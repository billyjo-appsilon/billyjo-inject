'use strict';

// Compatibility entrypoint. The former implementation launched a private
// headless browser and could overwrite the live form. All callers now flow
// through the verified existing-Chrome deployment implementation.
if (require.main === module) {
  require('./deploy-fix');
} else {
  module.exports = require('./existing-chrome-logscript');
}
