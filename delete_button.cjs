const fs = require('fs');
const path = require('path');

const target = 'src/components/atoms/Button.tsx';
if (fs.existsSync(target)) {
  fs.unlinkSync(target);
  console.log('Successfully deleted ' + target);
} else {
  console.log(target + ' does not exist');
}
