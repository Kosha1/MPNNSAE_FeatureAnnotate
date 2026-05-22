//click Handler for ToDo List
function handleListClick(event) {
    // Find the closest list item that was clicked
    const clickedItem = event.target.closest('li');

    // Check if the click was actually inside a list item
    if (clickedItem && todoList.contains(clickedItem)) {
        const itemId = clickedItem.dataset.id;
        console.log('You clicked Item ' + itemId);

        //Remove highlight from all list items
        const items = todoList.getElementsByTagName('li');
        for (const item of items){
            item.classList.remove('highlight-entry');
        }
        clickedItem.classList.add('highlight-entry');
    }
}

// Generate 500 items dynamically for demonstration
const todoList = document.getElementById('todoList');
todoList.addEventListener('click', handleListClick);

const completedList = document.getElementById('completedList');

let htmlContent = '';

for (let i = 1; i <= 500; i++) {
    // Store the ID in a data attribute for clean data retrieval
    htmlContent += `<li data-id="${i}">Item ${i}</li>`;
}
todoList.innerHTML = htmlContent;

completedList.innerHTML = htmlContent;


//Molstar intialization
//Create arrays for pdb ids and residue ids
const pdbs = ['1cbs', '1hga', '2atw', '1bvc', '1crn', '1mbn', '1bqb', '1al1', '1cew', '3c04'];
const res_ids = [23, 53, 12, 8, 42, 28, 19, 27, 51, 39];


//loop through 10 proteins and container
for (let i = 1; i <=1; i++){
    let pdb_id = pdbs[i-1];
    let res_id = res_ids[i-1];

    const viewerInstance = new PDBeMolstarPlugin();
    const options = {
        moleculeId: pdb_id,
        hideControls: true,
        hideCanvasControls: ['all'],
        bgColor: {r: 255, g: 255, b: 255},
        lighting:'flat',
        visualQuality: 'low',
        landscape: false,

        hideStructure: ['water', 'het', 'carbs'], // Hides water, heteroatoms/ligands, and carbohydrates
        visualStyle: 'cartoon',          // Forces the protein to render cleanly as a cartoon
    };

    //get container element
    let container_select = "#prot" + i + " .protein-render";
    const viewerContainer = document.querySelector(container_select);
    
    viewerInstance.render(viewerContainer, options);

    // Wait for the structure to finish initializing
    const loadSubscription = viewerInstance.events.loadComplete.subscribe(() => {
        viewerInstance.visual.select({
            data: [
                {
                    // Note: Use label_asym_id (mmCIF standard) instead of struct_asym_id
                    label_asym_id: 'A',          
                    beg_label_seq_id: res_id,        // Target residue ID start
                    end_label_seq_id: res_id,        // Target residue ID end

                    label_atom_id: 'CA',
                    sizeFactor: 2.5, 
                    
                    // Set structural parameters directly in the selection object
                    color: '#ff0000',            // Solid Red hex color
                    representation: 'spacefill', // Renders the selection as spheres
                    representationColor: '#ff0000',
                    
                    sideChain: false,            // Strips sidechains to isolate backbone atoms
                    //focus: true                  // Centers and zooms the camera onto this sphere
                }
            ],
            // Optional: Keep the rest of the protein white/neutral to help the red sphere pop
            nonSelectedColor: '#0000ff' 
        });

        // Clean up the subscription event to prevent memory leaks
        loadSubscription.unsubscribe();
    });
}

/* TO IMPLEMENT SAE DIMENSION TASKS, INITIALIZE 10 PERMANENT WEBGL CONTEXT AND REUSE THEM WITH THIS CODE SNIPPET
// Clear any existing selections/highlights first
        viewer.visual.clearSelection();
        
        // Dynamically load the new protein into the existing canvas context
        // PDBeMolstar's applyPreset updates the canvas without destroying the WebGL context
        viewer.applyPreset({
            pdbId: proteinConfig.pdbId,
        });
*/

/* original prototype for 1 protein
// Create an instance of the PDBeMolstar plugin
const viewerInstance = new PDBeMolstarPlugin();

// Define the PDB ID and the specific residue to highlight (e.g., residue 150)
const options = {
    moleculeId: '1cbs', // Replace with your target PDB ID
    hideControls: true,
    hideCanvasControls: ['all'],
    bgColor: {r: 255, g: 255, b: 255},
    lighting:'flat',

    hideStructure: ['water', 'het', 'carbs'], // Hides water, heteroatoms/ligands, and carbohydrates
    visualStyle: 'cartoon',          // Forces the protein to render cleanly as a cartoon

};

// Get the container element
const viewerContainer = document.querySelector('#prot1 .protein-render');

// Render the protein and the highlighted/circled area
viewerInstance.render(viewerContainer, options);


// Wait for the structure to finish initializing
viewerInstance.events.loadComplete.subscribe(() => {
    
    viewerInstance.visual.select({
        data: [
            {
                // Note: Use label_asym_id (mmCIF standard) instead of struct_asym_id
                label_asym_id: 'A',          
                beg_label_seq_id: 55,        // Target residue ID start
                end_label_seq_id: 55,        // Target residue ID end

                label_atom_id: 'CA',
                sizeFactor: 2.5, 
                
                // Set structural parameters directly in the selection object
                color: '#ff0000',            // Solid Red hex color
                representation: 'spacefill', // Renders the selection as spheres
                representationColor: '#ff0000',
                
                sideChain: false,            // Strips sidechains to isolate backbone atoms
                //focus: true                  // Centers and zooms the camera onto this sphere
            }
        ],
        // Optional: Keep the rest of the protein white/neutral to help the red sphere pop
        nonSelectedColor: '#0000ff' 
    });

});
*/