# Chocolate Factory

Open index.html in a current browser with WebGL 2 and WebAssembly enabled. All generation, SVG processing and downloads run locally. To publish on GitHub Pages, place index.html at the root of your Pages publishing folder. No build or server is required for the supplied page.

## Make a set

1. Choose a shape and 1 to 24 chocolates. For a 3 by 5 layout, choose Rectangle, 15 slots and 5 columns. Incomplete rows are centred. Some shapes leave extra space.
2. Choose paper wrappers (37 mm centres, one removable printed liner per switch) or Compact (30.6 mm centres, switch sockets built into the box).
3. Choose Hearts, Plain or Custom. For best results use a simple filled silhouette on a transparent background under 2 MB. Convert text to paths. Artwork is traced at 1000 pixels on the longest side, simplified, centred and fitted within the lid margin. Reduce the scale if edges disappear. Inspect the preview before printing.
4. Drag to rotate, scroll to zoom and use the Chocolates toggle to inspect the seats. Check both parts against your print bed.
5. Download individual binary STLs or a ZIP. Print one box and lid and, in wrapper mode, one copy of the wrapper per slot. Keep millimetres and 100% scale. The lid prints exterior down. Artwork outlines are approximately 0.38 mm wide and 0.05 mm deep. STL files contain geometry only. Paint in your slicer and check the first layer, since shallow outlines may disappear in slicing.
6. Print a chocolate keycap for each slot and use one MX switch per slot. Trim or fold the metal pins before fitting. Test a small set with your filament and switch before printing larger boxes. Fit and switch travel have not been physically verified.

## Custom lid artwork

In Box & lid, choose Custom. Add several SVGs at once or add text one line at a time. Select a layer to change size, rotation and horizontal or vertical placement. Duplicate makes a separate copy. Centre resets position. Movement is measured as a percentage of available space. Overlapping designs merge before the 0.05 mm outline is engraved.

Choose from 92 embedded Latin fonts or load a TTF, OTF, WOFF or WOFF2 file locally. Letters outside the embedded Latin set may use your device's fallback fonts. Check the preview and use a local font for other scripts. Choose bold lettering for small lids. Artwork and fonts stay in the current tab.

## Design chocolates

Choose Chocolates and pick a slot on the numbered map. Use Piece to inspect the keycap and Box to see the assortment. Choose from ten bases and eleven raised decorations, leave the top plain or upload a separate SVG per slot. The picker uses models from Chocolate_Clickers_15.blend. The original MX fittings are part of the bases.

Each uploaded SVG can rotate independently in one-degree steps or quarter turns. Positive angles turn clockwise as viewed from outside. Use 0° to reset.

Use simple bold filled SVG shapes with a transparent background. The outline is automatically scaled to the usable flat surface. Custom toppings rise 0.6 mm above the 10 mm base. Change colour at the first layer above 10 mm. Built-in decorations have varying heights up to 1 mm. Inspect narrow strokes in your slicer. The lid uses a separate SVG with a recessed outline.

Download a single piece or the complete ZIP. Matching geometries are grouped by quantity even if preview colours differ. Print notes list slot numbers. Designs are local to the tab and reset on reload. No physical test prints have been made.

## Edit the generator

In source, run npm ci then node build.cjs with a recent Node.js LTS release. The build creates Chocolate-Factory/index.html and NOTICES.txt. geometry.js contains the profiles, layout and engraving operations. app.js handles controls and file conversion. preview.js runs the Three.js scene. The binary assets hold the original switch mount, fluted liner and chocolate base and topping meshes. Third-party notices are included in the page and NOTICES.txt.

