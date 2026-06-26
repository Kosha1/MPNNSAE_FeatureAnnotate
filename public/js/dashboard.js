let enabledInputs = false;

//click Handler for ToDo List
function handleListClick(event) {
    if(enabledInputs){
        // Find the closest list item that was clicked
        const clickedItem = event.target.closest('li');

        // Check if the click was actually inside a list item
        if (clickedItem && todoList.contains(clickedItem)) {
            const itemId = clickedItem.dataset.id;
            console.log('You clicked Item ' + itemId);
            fetchDimData(itemId);//retrieve data for this SAE dimension

            //Remove highlight from all list items
            const items = todoList.getElementsByTagName('li');
            for (const item of items){
                item.classList.remove('highlight-entry');
            }
            clickedItem.classList.add('highlight-entry');
        }
    }
}

const todoList = document.getElementById('todoList');
todoList.addEventListener('click', handleListClick);
const completedList = document.getElementById('completedList');
completedList.addEventListener('click', handleListClick);

//Store Molstar viewer instances
const numProteins = 10;
let molStarInstances = [];
const viewer_options = {
    hideControls: true,
    hideCanvasControls: ['all'],
    bgColor: {r: 255, g: 255, b: 255},
    lighting:'flat',
    visualQuality: 'low',
    landscape: false,

    hideStructure: ['water', 'het', 'carbs'], // Hides water, heteroatoms/ligands, and carbohydrates
    visualStyle: 'cartoon',
}

initWebpage();


//Molstar intialization
//Create arrays for pdb ids and residue ids
const pdbs = ['7leq', '1hga', '2atw', '1bvc', '1crn', '1mbn', '1bqb', '1al1', '1cew', '3c04'];
const res_ids = [150, 53, 12, 8, 42, 28, 19, 27, 51, 39];

/*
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
                    //label_asym_id: 'A',          
                    auth_asym_id: 'E',          //author annotated chain ID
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
*/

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

async function initWebpage(){
    const completed_dims = await getCompletedDims();

    if (completed_dims === null){
        alert("An Error occurred during backend fetching");
        return;
    }

    //Initialize And Populate ToDO Lists and CompletedLists
    initLists(completed_dims);

    await initMolstar();

    enabledInputs = true;
}

function initLists(completed){
    let todoHTMLContent = '';
    let completedHTMLContent = '';

    const total_dims = 256 + 10;

    //Initialize Completed List UI
    const completedSet = new Set();
    for(let i = 0; i < completed.length; i++){
        completedHTMLContent += `<li data-id="c${completed[i]}">Dim ${completed[i]}</li>`;
        completedSet.add(completed[i]);
    }
    //Intialize ToDO List UI
    for (let i = 1; i <= total_dims; i++){
        if(!completedSet.has(i)){
            todoHTMLContent += `<li data-id="t${i}">Dim ${i}</li>`;
        }
    }

    todoList.innerHTML = todoHTMLContent;
    completedList.innerHTML = completedHTMLContent;
}

async function initMolstar(){
    const options = {
        moleculeId: '', // Leave blank
        ...viewer_options,
    };

    for(let i = 1; i <= numProteins; i++){
        const viewerInstance = new PDBeMolstarPlugin();
        molStarInstances.push(viewerInstance);//store instance in global array

        let container_select = "#prot" + i + " .protein-render";
        const viewerContainer = document.querySelector(container_select);

        viewerInstance.render(viewerContainer, options);
    }
}

/*
** Draw the newly fetched Proteins with highlighted residue onto canvases   
*/
function displayProteins(pdbList){
    if (pdbList.length !== numProteins){
        alert("Fatal Error: Protein Lengths Do not Match");
        console.log("Number of Displayed Proteins does not match");
        return;
    }

    for(let i = 0; i < numProteins; i++){
        //parse the pdb display infor
        let newPdbId = pdbList[i].slice(0, 4);
        let newChain = pdbList[i][4];
        let newResId = pdbList[i].slice(5);

        molStarInstances[i].visual.update({ moleculeId: newPdbId, ...viewer_options }, true); //clear previously displayed protein

        const loadSubscription = molStarInstances[i].events.loadComplete.subscribe(() => {
            molStarInstances[i].visual.select({
                data: [{
                    // Note: Use label_asym_id (mmCIF standard) instead of struct_asym_id for author labeled chain
                    label_asym_id: newChain,          
                    beg_label_seq_id: newResId,        // Target residue ID start
                    end_label_seq_id: newResId,        // Target residue ID end

                    label_atom_id: 'CA',
                    sizeFactor: 2.5, 
                    
                    // Set structural parameters directly in the selection object
                    color: '#ff0000',            // Solid Red hex color
                    representation: 'spacefill', // Renders the selection as spheres
                    representationColor: '#ff0000',
                    
                    sideChain: false,            // Strips sidechains to isolate backbone atoms
                    //focus: true                  // Centers and zooms the camera onto this sphere
                }],
        
                nonSelectedColor: '#0000ff' 
            });
            
            // Unsubscribe so this hook doesn't trigger on future loads unintentionally
            loadSubscription.unsubscribe();
        });
        

    }
}

//*****REQUESTS TO LARAVEL BACKEND*****
// Helper to extract the cookie value
function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
}

async function getCompletedDims(){
    const url = '/user/completeddims';

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest', // Ensures Laravel returns JSON
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const completedDims = await response.json();
        
        return completedDims;
        
    } catch (error) {
        console.error('Error fetching user data:', error);

        return null;
    }
}

async function fetchDimData(dim){
    let dim_id = dim.slice(1);
    const url = '/user/getdimdata/' + dim_id;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest', // Ensures Laravel returns JSON
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const dimdata = await response.json();
        console.log(dimdata);

        displayProteins(dimdata);
        
        
        
    } catch (error) {
        console.error('Error fetching user data:', error);

        return null;
    }
}