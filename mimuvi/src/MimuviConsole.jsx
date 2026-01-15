/*
MIMUVI Console v0.3
Minimalistic Music & Video
ScriptUI panel for Adobe After Effects

FEATURES:
- Build base scene (master comp + semantic controls)
- Add Opacity Node (neuro-safe procedural animation)

INSTALL:
Copy this file to:
Support Files/Scripts/ScriptUI Panels/

Then restart After Effects and open:
Window > Mimuvi Console
*/

(function (thisObj) {

    function buildUI(thisObj) {

        var win = (thisObj instanceof Panel)
            ? thisObj
            : new Window("palette", "Mimuvi Console", undefined, { resizeable: true });

        if (!win) return;

        // --- UI layout ---
        win.orientation = "column";
        win.alignChildren = ["fill", "top"];

        var header = win.add("statictext", undefined, "MIMUVI – Minimalistic Music & Video");
        header.alignment = "center";

        win.add("panel", undefined, undefined); // divider

        // --- Build Scene button ---
        var btnBuild = win.add("button", undefined, "Build Scene");

        btnBuild.onClick = function () {

            if (!app.project) {
                alert("No project open.\nFile → New → New Project");
                return;
            }

            app.beginUndoGroup("MIMUVI Build Scene");

            var compName = "MIMUVI_MASTER";
            var comp = null;

            for (var i = 1; i <= app.project.numItems; i++) {
                var item = app.project.item(i);
                if (item instanceof CompItem && item.name === compName) {
                    comp = item;
                    break;
                }
            }

            if (!comp) {
                comp = app.project.items.addComp(
                    compName,
                    1920,
                    1080,
                    1,
                    60,
                    30
                );
            }

            var ctrl = comp.layer("CTRL_NULL");
            if (!ctrl) {
                ctrl = comp.layers.addNull();
                ctrl.name = "CTRL_NULL";

                var fx = ctrl.property("Effects");

                fx.addProperty("ADBE Slider Control").name = "Global_Intensity";
                fx.addProperty("ADBE Slider Control").name = "Calmness_Level";
                fx.addProperty("ADBE Slider Control").name = "Breath_Pace";
                fx.addProperty("ADBE Slider Control").name = "Emotional_Warmth";
                fx.addProperty("ADBE Slider Control").name = "Visual_Complexity";
            }

            var baseLayers = ["BG", "CHAR", "DECOR_01", "DECOR_02"];

            for (var j = 0; j < baseLayers.length; j++) {
                if (!comp.layer(baseLayers[j])) {
                    var solid = comp.layers.addSolid(
                        [0, 0, 0],
                        baseLayers[j],
                        comp.width,
                        comp.height,
                        1
                    );
                    solid.moveToEnd();
                }
            }

            app.endUndoGroup();
            alert("MIMUVI scene ready.");
        };

        win.add("panel", undefined, undefined); // divider

        // --- Add Opacity Node button ---
        var btnOpacity = win.add("button", undefined, "Add Opacity Node");

        btnOpacity.onClick = function () {

            if (!app.project || !app.project.activeItem || !(app.project.activeItem instanceof CompItem)) {
                alert("Please select the MIMUVI_MASTER comp.");
                return;
            }

            var comp = app.project.activeItem;

            if (comp.selectedLayers.length !== 1) {
                alert("Please select exactly ONE layer to apply the Opacity Node.");
                return;
            }

            var layer = comp.selectedLayers[0];

            var expr =
                "// MIMUVI Opacity Node (neuro-safe)\n" +
                "ctrl = thisComp.layer('CTRL_NULL');\n" +
                "gi = ctrl.effect('Global_Intensity')('Slider');\n" +
                "calm = ctrl.effect('Calmness_Level')('Slider');\n" +
                "\n" +
                "// Map semantic sliders\n" +
                "base = linear(gi, 0, 100, 30, 90);\n" +
                "calmFactor = linear(calm, 0, 100, 0.5, 1.0);\n" +
                "\n" +
                "// Slow smoothing (seconds)\n" +
                "smoothTime = 10;\n" +
                "valueAtTime(time - smoothTime) * calmFactor + base * (1 - calmFactor);\n";

            app.beginUndoGroup("MIMUVI Add Opacity Node");

            layer.property("Transform").property("Opacity").expression = expr;

            app.endUndoGroup();

            alert(
                "Opacity Node added.\n\n" +
                "Driven by:\n" +
                "- Global_Intensity\n" +
                "- Calmness_Level\n\n" +
                "Smoothing: slow & predictable."
            );
        };

        win.layout.layout(true);
        return win;
    }

    var myUI = buildUI(thisObj);
    if (myUI instanceof Window) {
        myUI.center();
        myUI.show();
    }

})(this);
