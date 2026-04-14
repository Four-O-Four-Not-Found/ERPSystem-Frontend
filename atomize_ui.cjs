const fs = require('fs');
const path = require('path');

const categorization = {
  atoms: ['badge.tsx', 'Button.tsx', 'checkbox.tsx', 'input.tsx', 'label.tsx', 'progress.tsx', 'Separator.tsx', 'skeleton.tsx', 'slider.tsx', 'switch.tsx', 'textarea.tsx', 'toggle.tsx', 'avatar.tsx', 'card.tsx'],
  molecules: ['accordion.tsx', 'alert.tsx', 'alert-dialog.tsx', 'aspect-ratio.tsx', 'breadcrumb.tsx', 'calendar.tsx', 'collapsible.tsx', 'context-menu.tsx', 'dialog.tsx', 'dropdown-menu.tsx', 'hover-card.tsx', 'input-otp.tsx', 'menubar.tsx', 'popover.tsx', 'radio-group.tsx', 'scroll-area.tsx', 'select.tsx', 'tabs.tsx', 'toggle-group.tsx', 'tooltip.tsx', 'form.tsx', 'sonner.tsx'],
  organisms: ['carousel.tsx', 'chart.tsx', 'command.tsx', 'drawer.tsx', 'navigation-menu.tsx', 'pagination.tsx', 'resizable.tsx', 'sheet.tsx', 'sidebar.tsx', 'table.tsx'],
  hooks: ['use-mobile.ts'],
  utils: ['utils.ts']
};

const srcBase = 'src/app/components/ui';

Object.entries(categorization).forEach(([category, files]) => {
  const destDir = category === 'hooks' || category === 'utils' 
    ? path.join('src', category)
    : path.join('src', 'components', category);
  
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

  files.forEach(file => {
    const srcPath = path.join(srcBase, file);
    const destPath = path.join(destDir, file);
    if (fs.existsSync(srcPath)) {
      try {
        let content = fs.readFileSync(srcPath, 'utf8');
        // Update internal imports to use @/ paths
        content = content.replace(/from "\.\/utils"/g, 'from "@/utils/utils"');
        content = content.replace(/from "\.\/button"/g, 'from "@/components/atoms/Button"');
        content = content.replace(/from "\.\/input"/g, 'from "@/components/atoms/input"');
        content = content.replace(/from "\.\/separator"/g, 'from "@/components/atoms/Separator"');
        content = content.replace(/from "\.\/sheet"/g, 'from "@/components/organisms/sheet"');
        content = content.replace(/from "\.\/skeleton"/g, 'from "@/components/atoms/skeleton"');
        content = content.replace(/from "\.\/tooltip"/g, 'from "@/components/molecules/tooltip"');
        content = content.replace(/from "\.\/use-mobile"/g, 'from "@/hooks/use-mobile"');
        
        fs.writeFileSync(destPath, content);
        console.log(`Migrated ${file} to ${destDir}`);
      } catch (e) {
        console.error(`Failed to migrate ${file}: ${e.message}`);
      }
    }
  });
});
