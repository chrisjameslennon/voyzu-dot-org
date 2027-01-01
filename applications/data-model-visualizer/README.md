# Data Model Visualizer

The application uses the standard top navigation, with no left navigation. Its home page is at `/implementer-tools/data-model-visualizer`. It displays generated entities, relationships and their details, with saved diagram positions and viewport (zoom and pan).

Change connection opens a radio-button selector directly on the home page for `.generated (all applications)` or any active application in the composed project. Application models live at `applications/<application>/data-models/`. Applications without compiled models show an empty Flow view. Omitted applications are not selectable.

The combined Flow document is `.generated/data-model.flow.json`; each application's Flow document is `data-models/.generated/merged/merged.flow.json`. Generate application models through installation or the parser, then run `voyzu compose` to refresh the combined model.

The selected connection persists in `app-data/data-model-visualizer/connection.json`. Diagram layouts remain under `app-data/data-model-visualizer/<package-name>/flow.json`, with `project` used for the combined model. Reset layout clears the saved viewport and fits the diagram. The home page and the connection/layout APIs require ADMIN or IMPLEMENTER permission.
