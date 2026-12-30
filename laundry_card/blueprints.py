"""Generate shareable Home Assistant blueprints from the tested schedules."""
import json
from pathlib import Path
import yaml
from .scheduler import build, helper

ROOT = Path(__file__).resolve().parents[1]
DOMAINS = json.loads(Path(__file__).with_name("entities.json").read_text())


class Input(str):
    """Home Assistant resolves a !input before evaluating automation templates."""


class Dumper(yaml.SafeDumper):
    pass


Dumper.add_representer(Input, lambda d, key: d.represent_scalar("!input", str(key)))


def dumps(data):
    return yaml.dump(data, Dumper=Dumper, sort_keys=False, allow_unicode=True, width=110)


def example_entities(machine):
    return {field: f"{domain}.example_{machine}_{field}"
            for field, domain in DOMAINS[machine].items()}


def card_example():
    return {"type": "custom:rethink-laundry-card",
            **{machine: {**example_entities(machine), "plan": helper(machine),
                         "automation": f"automation.example_{machine}_start"}
               for machine in DOMAINS}}


def blueprint(machine):
    entities = example_entities(machine)
    config = build(machine, entities)
    # Construct the concrete schedule first. Targets and state triggers can take
    # !input directly. Expose selectors as variables for use inside Jinja.
    refs = {value: key for key, value in {**entities, "plan": helper(machine)}.items()}
    used, variables = set(), {}

    def convert(item):
        if isinstance(item, list):
            return [convert(v) for v in item]
        if isinstance(item, dict):
            return {k: convert(v) for k, v in item.items()}
        if not isinstance(item, str):
            return item
        if item in refs:
            used.add(refs[item])
            return Input(refs[item])
        for entity, field in refs.items():
            direct = f"states.{entity}."
            quoted = repr(entity)
            if direct in item or quoted in item:
                name = "ref_" + field
                item = item.replace(direct, f"states[{name}].").replace(quoted, name)
                variables[name] = Input(field)
                used.add(field)
        if "example_" in item or helper(machine) in item:
            raise ValueError(f"Unconverted entity in {item}")
        return item

    title = config.pop("alias")
    description = config.pop("description")
    config = convert(config)
    groups = {
        "booking": {"name": "Schedule helper", "input": {}},
        "readings": {"name": "Reported values", "input": {}},
        "options": {"name": "Selections and delay" if machine == "washer" else "Selections", "input": {}},
        "controls": {"name": "Appliance buttons", "input": {}},
    }
    for field, domain in {"plan": "input_text", **DOMAINS[machine]}.items():
        if field not in used:
            continue
        group = {"input_text": "booking", "select": "options", "number": "options",
                 "button": "controls"}.get(domain, "readings")
        label = field.replace("_", " ").capitalize()
        groups[group]["input"][field] = {
            "name": label,
            "selector": {"entity": {"filter": [{"domain": domain}]}}
        }
    return {
        "blueprint": {
            "name": title,
            "description": description + " Use a dedicated text helper (255 characters) and the same " +
                           machine + " entities as the Rethink Laundry Card. Enable Remote Start on the panel.",
            "domain": "automation",
            "homeassistant": {"min_version": "2026.11.0"},
            "input": groups,
        },
        "variables": variables,
        **config,
    }


def files():
    for machine in DOMAINS:
        yield ROOT / "blueprints" / f"{machine}.yaml", dumps(blueprint(machine))
    yield ROOT / "examples/card.yaml", dumps(card_example())


if __name__ == "__main__":
    for path, content in files():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
