const fs = require('fs');
const path = require('path');

const categorization = {
  atoms: ['badge.tsx', 'button.tsx', 'checkbox.tsx', 'input.tsx', 'label.tsx', 'progress.tsx', 'separator.tsx', 'skeleton.tsx', 'slider.tsx', 'switch.tsx', 'textarea.tsx', 'toggle.tsx', 'avatar.tsx', 'card.tsx'],
  molecules: ['accordion.tsx', 'alert.tsx', 'alert-dialog.tsx', 'aspect-ratio.tsx', 'breadcrumb.tsx', 'calendar.tsx', 'collapsible.tsx', 'context-menu.tsx', 'dialog.tsx', 'dropdown-menu.tsx', 'hover-card.tsx', 'input-otp.tsx', 'menubar.tsx', 'popover.tsx', 'radio-group.tsx', 'scroll-area.tsx', 'select.tsx', 'tabs.tsx', 'toggle-group.tsx', 'tooltip.tsx', 'form.tsx'],
  organisms: ['carousel.tsx', 'chart.tsx', 'command.tsx', 'drawer.tsx', 'navigation-menu.tsx', 'pagination.tsx', 'resizable.tsx', 'sheet.tsx', 'sidebar.tsx', 'table.tsx'],
  hooks: ['use-mobile.ts'],
  utils: ['utils.ts']
};

const srcBase = 'src/app/components/ui';
const destBase = 'src';

Object.entries(categorization).forEach(([category, files]) => {
  const destDir = category === 'hooks' || category === 'utils' 
    ? path.join(destBase, category)
    : path.join(destBase, 'components', category);
  
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  files.forEach(file => {
    const srcPath = path.join(srcBase, file);
    const destPath = path.join(destDir, file);
    if (fs.existsSync(srcPath)) {
      try {
        fs.renameSync(srcPath, destPath);
        console.log(`Moved ${file} to ${destDir}`);
      } catch (e) {
        console.error(`Failed to move ${file}: ${e.message}`);
      }
    } else {
      console.log(`File not found: ${srcPath}`);
    }
  });
});
