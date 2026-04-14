$root = "c:\Users\Lenovo\source\repos\ERPSystem-Frontend2"
$atomsDir = "$root\src\components\atoms"
$moleculesDir = "$root\src\components\molecules"
$organismsDir = "$root\src\components\organisms"
$srcBase = "$root\src\app\components\ui"

if (!(Test-Path $atomsDir)) { New-Item -ItemType Directory -Force -Path $atomsDir }
if (!(Test-Path $moleculesDir)) { New-Item -ItemType Directory -Force -Path $moleculesDir }
if (!(Test-Path $organismsDir)) { New-Item -ItemType Directory -Force -Path $organismsDir }

$atoms = @("badge.tsx", "button.tsx", "checkbox.tsx", "input.tsx", "label.tsx", "progress.tsx", "separator.tsx", "skeleton.tsx", "slider.tsx", "switch.tsx", "textarea.tsx", "toggle.tsx", "avatar.tsx")
foreach ($f in $atoms) { if (Test-Path "$srcBase\$f") { 
    Write-Host "Copying $f to atoms..."
    Copy-Item "$srcBase\$f" "$atomsDir\$f" -Force 
} }

$molecules = @("accordion.tsx", "alert.tsx", "alert-dialog.tsx", "aspect-ratio.tsx", "breadcrumb.tsx", "calendar.tsx", "collapsible.tsx", "context-menu.tsx", "dialog.tsx", "dropdown-menu.tsx", "hover-card.tsx", "input-otp.tsx", "menubar.tsx", "popover.tsx", "radio-group.tsx", "scroll-area.tsx", "select.tsx", "tabs.tsx", "toggle-group.tsx", "tooltip.tsx", "form.tsx", "sonner.tsx")
foreach ($f in $molecules) { if (Test-Path "$srcBase\$f") { 
    Write-Host "Copying $f to molecules..."
    Copy-Item "$srcBase\$f" "$moleculesDir\$f" -Force 
} }

$organisms = @("carousel.tsx", "chart.tsx", "command.tsx", "drawer.tsx", "navigation-menu.tsx", "pagination.tsx", "resizable.tsx", "sheet.tsx", "sidebar.tsx", "table.tsx", "card.tsx")
foreach ($f in $organisms) { if (Test-Path "$srcBase\$f") { 
    Write-Host "Copying $f to organisms..."
    Copy-Item "$srcBase\$f" "$organismsDir\$f" -Force 
} }

Write-Host "Migration complete!"
