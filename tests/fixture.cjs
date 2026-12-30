// Fabricated states only. Browser tests never require HA or a recorded session.
const schema = require('../laundry_card/entities.json')
const courses = {
  washer: Object.keys(require('../laundry_card/washer-options.json')),
  dryer: Object.keys(require('../laundry_card/dryer-options.json')),
}
const makeDevice = (key) => {
  const values = {
    connection: 'Quiet', verification: 'Verified', result: 'Ready', last_power: 'Off',
    power_on: 'unknown', refresh: 'unknown', reset: 'unknown', delay: '0',
  }
  return Object.fromEntries(Object.entries(schema[key]).map(([field, domain]) => {
    const state = values[field] ?? (domain === 'button' ? 'unavailable' : domain === 'select' ? 'Automatic' : 'unknown')
    const options = field === 'target_course'
      ? ['Automatic', ...courses[key]]
      : domain === 'select' ? ['Automatic'] : []
    return [field, {state, attributes: {options}}]
  }))
}
module.exports = {washer: makeDevice('washer'), dryer: makeDevice('dryer')}
