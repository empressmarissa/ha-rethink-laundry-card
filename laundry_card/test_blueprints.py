"""Run the exported YAML in the same simulated clock and state machine as the installer."""
import json
import unittest

import yaml
from jinja2 import Environment

from .blueprints import DOMAINS, ROOT, card_example, files
from .test_scheduler import Engine
from .scheduler import options


def loaded_schedule(machine):
    e = Engine(machine)

    class Loader(yaml.SafeLoader):
        pass

    for key in DOMAINS[machine]:
        if key not in e.e:
            e.e[key] = "sensor." + key
            e.states.add(e.e[key], "Automatic" if key.startswith("target_") else "unknown", e.armed-1)

    entity_ids = {**e.e, "plan": e.plan}
    selected = set()

    def select(loader, node):
        key = loader.construct_scalar(node)
        selected.add(key)
        return entity_ids[key]

    Loader.add_constructor("!input", select)
    raw = (ROOT / "blueprints" / (machine + ".yaml")).read_text()
    e.cfg = yaml.load(raw, Loader=Loader)
    e.env.globals.update(e.cfg["variables"])
    return e, selected


class TestBlueprints(unittest.TestCase):
    def test_artifacts(self):
        for path, content in files():
            self.assertEqual(path.read_text(), content)
        metadata = json.loads((ROOT / "hacs.json").read_text())
        module = ROOT / "dist" / metadata["filename"]
        self.assertIn("customElements.define('rethink-laundry-card'", module.read_text())
        self.assertEqual(list(module.parent.iterdir()), [module])

    def test_template_and_selector_coverage(self):
        def check(value):
            if isinstance(value, dict):
                for v in value.values():
                    check(v)
            elif isinstance(value, list):
                for v in value:
                    check(v)
            elif isinstance(value, str) and "{{" in value:
                Environment().parse(value)
                self.assertNotIn("example_", value)
                self.assertNotIn("input_text.", value)

        for k in DOMAINS:
            e, selected = loaded_schedule(k)
            check(e.cfg)
            inputs = {field: spec for section in e.cfg["blueprint"]["input"].values()
                      for field, spec in section["input"].items()}
            self.assertEqual(set(inputs), selected)
            for key, spec in inputs.items():
                domain = spec["selector"]["entity"]["filter"][0]["domain"]
                self.assertEqual(domain, card_example()[k][key].split(".")[0])

    def test_card_and_scheduler_programmes_match(self):
        source = (ROOT / 'mockups/laundry-room.html').read_text()
        models = json.loads(next(line for line in source.splitlines() if line.startswith("const models=")).split("=", 1)[1])
        for machine, data in (("washer", models["w"]), ("dryer", models["d"])):
            self.assertEqual(len(data), 23)
            self.assertEqual(options(machine), {course: list(fields) for course, fields in data.items()})

    def test_dryer_sleep_and_restore(self):
        for signature in ("Mixed Fabric|Efficiency|Iron|unknown|on|on",
                          "Timed Dry|unknown|unknown|80|off|on"):
            for mode in ("ok", "lost", "cancel", "mismatch", "rejected", "unexpected", "stale", "off"):
                with self.subTest(signature=signature, mode=mode):
                    e, _ = loaded_schedule("dryer")
                    e.mode = mode
                    e.states.add(e.plan, f"W|{e.due}|{signature}", e.armed)
                    e.trigger = {"platform": "state"}
                    e.now = e.due-100
                    phase = "Sleep" if "Timed" in signature else "Off"
                    for field, value in dict(last_report=e.now, power="off", last_power=phase,
                                             status=phase, course="unknown").items():
                        e.states.add(e.e[field], value, e.now)
                    e.evaluate()
                    self.assertTrue(e.states(e.plan).startswith("Q|"))
                    for field, value in dict(connection="Quiet", remote_start="off" if mode=="off" else "unknown",
                                             power="unknown", status="unknown").items():
                        e.states.add(e.e[field], value, e.now)
                    e.evaluate()
                    e.trigger = {"platform": "time_pattern"}
                    e.now = e.due-60
                    e.evaluate()
                    self.assertFalse(e.sent)
                    if mode in ("ok", "stale"):
                        self.assertEqual(e.states(e.plan), f"A|{e.due}|{signature}")
                        self.assertEqual(e.ops, ["power_on", "apply_settings"])
                    if mode in ("lost", "cancel", "unexpected"):
                        self.assertEqual(e.ops, ["power_on"])
                    if mode == "off":
                        self.assertFalse(e.ops)
                    e.now = e.due
                    # Restore finishes 43 seconds before the due tick. Deliberately
                    # exceed the 45 second freshness limit in the stale case.
                    e.states[e.e["last_report"]].state = e.now - (46 if mode == "stale" else 10)
                    e.evaluate()
                    e.evaluate()
                    self.assertEqual(len(e.sent), int(mode == "ok"))

    def test_washer_sleep_to_start(self):
        for mode in ("ok", "lost", "cancel", "mismatch", "rejected"):
            with self.subTest(mode=mode):
                e, _ = loaded_schedule("washer")
                e.mode = mode
                e.states.add(e.plan, f"W|{e.due}|Cotton|Cold|800 rpm|Medium|Rinse|off|on|off", e.armed)
                e.trigger = {"platform": "state"}
                e.now = e.due-100
                for field, value in dict(last_report=e.now, power="off", last_power="Off",
                                         status="Off", course="unknown").items():
                    e.states.add(e.e[field], value, e.now)
                e.evaluate()
                self.assertTrue(e.states(e.plan).startswith("Q|"))
                e.trigger = {"platform": "time_pattern"}
                e.now = e.due-60
                e.evaluate()
                self.assertEqual(e.ops.count("power_on"), 1)
                self.assertFalse(e.sent)
                e.now = e.due
                e.states[e.e["last_report"]].state = e.now
                e.evaluate()
                e.evaluate()
                self.assertEqual(len(e.sent), int(mode == "ok"))

    def test_both_guards(self):
        for machine in DOMAINS:
            for field, value in [(None, None), ("remote_start", "off"), ("target_course", "Cotton"),
                                 ("connection", "Quiet"), ("verification", "unknown"),
                                 ("last_report", 1799999940), ("course", "unknown")]:
                with self.subTest(machine=machine, field=field):
                    e, _ = loaded_schedule(machine)
                    if field:
                        e.states[e.e[field]].state = value
                    e.evaluate()
                    e.evaluate()
                    self.assertEqual(e.ops, [] if field else ["start"])
