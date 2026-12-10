const { setTimeout: delay } = require('node:timers/promises');

// Poll from the test runner, not an eval loop inside the site's strict CSP.
module.exports = async (page, predicate, arg, {timeout = 5000} = {}) => {
  const deadline = Date.now() + timeout;
  do {
    if (await page.evaluate(predicate, arg)) return;
    await delay(50);
  } while (Date.now() < deadline);
  throw new Error('Browser condition was not met after ' + timeout + ' ms: ' + predicate.toString());
};
