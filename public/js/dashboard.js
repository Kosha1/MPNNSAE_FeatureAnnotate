let enabledInputs = false;
let selectedDim = null;//global variable that stores the currently selected dimension
let selectedIsNotAnnotatedDim = null;//global variables that stores if the currently selected dimension is Not Annotated

//Toggling Loading Overlay Functions
const loadingoverlay = document.getElementById("loading-overlay");
function showLoader(){
    loadingoverlay.classList.remove("hidden");
}
function hideLoader(){
    loadingoverlay.classList.add("hidden");
}

//click Handler for ToDo List
async function handleToDoListClick(event) {
    if(enabledInputs){
        // Find the closest list item that was clicked
        const clickedItem = event.target.closest('li');

        // Check if the click was actually inside a list item
        if (clickedItem && todoList.contains(clickedItem)) {
            const itemId = clickedItem.dataset.id;
            //prevent refreshes/requeries if clicking on currently selected dimensions
            if(selectedDim === itemId.slice(1)){
                return;
            }

            enabledInputs = false;
            showLoader();

            changeHighlight(clickedItem);

            selectedDim = itemId.slice(1);
            selectedIsNotAnnotatedDim = true;
            //console.log('You clicked Item ' + itemId);

            //Clear form and Annotation Submission Text
            annotate_form.reset();
            form_submit_status.textContent = "";
            previous_score = "";
            previous_text = "";

            await fetchDimData(itemId);//retrieve data for this SAE dimension

            hideLoader();
            enabledInputs = true;
        }
    }
}

async function handleCompletedListClick(event){
    if (enabledInputs){
        const clickedItem = event.target.closest('li');

        if(clickedItem && completedList.contains(clickedItem)){
            const itemId = clickedItem.dataset.id;
            //prevent refreshes/requeries if clicking on currently selected dimensions
            if(selectedDim === itemId.slice(1)){
                return;
            }

            enabledInputs = false;
            showLoader();

            changeHighlight(clickedItem);

            selectedDim = itemId.slice(1);
            selectedIsNotAnnotatedDim = false;
            //console.log('You clicked Item ' + itemId);

            //Clear form and Annotation Submission Text
            annotate_form.reset();
            form_submit_status.textContent = "";

            //Retrieve the currently stored annotation for this Completed Dimension
            fetchCurrentAnnotation(itemId);

            await fetchDimData(itemId);//retrieve data for this SAE dimension

            hideLoader();
            enabledInputs = true;
        }
    }
}

//Change the Highlighted List Item in ToDO and Completed Dimension Lists
function changeHighlight(clickedItem){
    //Remove highlight from all Completed And Todo list items
    let items = todoList.getElementsByTagName('li');
    for (const item of items){
        item.classList.remove('highlight-entry');
    }
    items = completedList.getElementsByTagName('li');
    for (const item of items){
        item.classList.remove('highlight-entry');
    }
    //add highlight to selected Dim
    clickedItem.classList.add('highlight-entry');
}

async function handleKeyPress(event){
    if (selectedDim === null || !enabledInputs){
        return;
    }
    const key = event.key;
    if (key !== "ArrowUp" && key !== "ArrowDown" && key !== "z"){
        return;
    }
    if (key === "ArrowUp" || key === "ArrowDown"){
        event.preventDefault();
    }

    const current_selected_dim = document.querySelector('.highlight-entry');

    enabledInputs = false;
    showLoader();

    if (current_selected_dim){
        const element_above = current_selected_dim.previousElementSibling;
        const element_below = current_selected_dim.nextElementSibling;

        if (key === "ArrowUp" && element_above){
            element_above.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
            });
            await selectDimensionElement(element_above);
        }
        else if (key === "ArrowDown" && element_below){
            element_below.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
            });
            await selectDimensionElement(element_below);
        }
        else if (key === "z"){
            let dim_element;
            if(selectedIsNotAnnotatedDim){//switch to completed list
                dim_element = document.querySelector('#completedList li');
            }
            else{//switch to ToDo list
                dim_element = document.querySelector('#todoList li');
            }

            if (dim_element){
                dim_element.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest',
                });

                await selectDimensionElement(dim_element);
            }
        }
    }

    hideLoader();
    enabledInputs = true;
}

async function selectDimensionElement(element){
    const itemId = element.dataset.id;
    changeHighlight(element);

    selectedDim = itemId.slice(1);
    if (itemId[0] === 'c') selectedIsNotAnnotatedDim = false;
    else selectedIsNotAnnotatedDim = true;

    //Clear form and Annotation Submission Text
    annotate_form.reset();
    form_submit_status.textContent = "";

    if(!selectedIsNotAnnotatedDim){
        //Retrieve the currently stored annotation for this Completed Dimension
        fetchCurrentAnnotation(itemId);
    }

    await fetchDimData(itemId);//retrieve data for this SAE dimension
}

document.addEventListener('keydown', handleKeyPress);

const todoList = document.getElementById('todoList');
todoList.addEventListener('click', handleToDoListClick);
const completedList = document.getElementById('completedList');
completedList.addEventListener('click', handleCompletedListClick);

//Annotation form
const annotate_form = document.getElementById('annotateForm');
annotate_form.addEventListener('submit', submitAnnotation);
const form_submit_status = document.getElementById('formstatus');
const textarea_form = document.getElementById('descriptionAnnotate');
const score_form = document.getElementById('annotateScore');

//Keep track of previous data in form in order not to submit same thing
let previous_text = null;
let previous_score = null;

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

async function initWebpage(){
    const completed_dims = await getCompletedDims();

    if (completed_dims === null){
        alert("An Error occurred during backend fetching");
        return;
    }

    //Initialize And Populate ToDO Lists and CompletedLists
    initLists(completed_dims);

    initProteinText();
    await initMolstar();

    hideLoader();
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

    const molStarPromises = [];//Array of promises that will track when molstar will finish rendering

    for(let i = 1; i <= numProteins; i++){
        const viewerInstance = new PDBeMolstarPlugin();
        molStarInstances.push(viewerInstance);//store instance in global array

        let container_select = "#prot" + i + " .protein-render";
        const viewerContainer = document.querySelector(container_select);

        const render_promise = viewerInstance.render(viewerContainer, options);
        molStarPromises.push(render_promise);
    }

    //Use Promise Array to await for completion of all proteins
    try{
        await Promise.all(molStarPromises);
    } catch(error){
        alert("One or more Proteins failed to load in MolStar Instance");
    }
}

function initProteinText(){
    for(let i = 1; i <= numProteins; i++){
        let text_div_id = "#prot" + i + " .protein-text";
        const text_div = document.querySelector(text_div_id);
        text_div.innerHTML = `<p>PDB:<span data-id='pdbid'></span> Chain:<span data-id='chainid'></span> Res:<span data-id='resid'></span>
        <b><span data-id='AAtype'></span></b> SS:<b><span data-id='secstruct'></span></b> ASA:<span data-id='asa'></span> <br>
        <span data-id='descr'></span>
        </p>`;
    }
}

/*
** Draw the newly fetched Proteins with highlighted residue onto canvases   
*/
async function displayProteins(dim_data){
    pdbList = dim_data["identifiers"];
    feature_arrays = dim_data["features"];

    if (pdbList.length !== numProteins){
        alert("Fatal Error: Protein Lengths Do not Match");
        console.log("Number of Displayed Proteins does not match");
        return;
    }

    const molstarUpdatePromises = [];

    for(let i = 0; i < numProteins; i++){
        //parse the pdb display info
        let newPdbId = pdbList[i].slice(0, 4);
        let newChain = pdbList[i][4];
        let newResId = pdbList[i].slice(5);

        if (pdbList[i] !== feature_arrays[i][0]){
            alert("Fatal Error: Server Side Protein Identifiers Do Not Match");
            return;
        }

        //Update Text Descriptions of Protein
        let protid = i+1;
        let pdb_text = newPdbId.toUpperCase();//capitalize every letter
        document.querySelector("#prot" + protid + " [data-id='pdbid']").textContent = pdb_text;
        document.querySelector("#prot" + protid + " [data-id='chainid']").textContent = newChain;
        document.querySelector("#prot" + protid + " [data-id='resid']").textContent = newResId;

        document.querySelector("#prot" + protid + " [data-id='AAtype']").textContent = feature_arrays[i][1];
        document.querySelector("#prot" + protid + " [data-id='secstruct']").textContent = feature_arrays[i][2];
        document.querySelector("#prot" + protid + " [data-id='asa']").textContent = feature_arrays[i][3];
        document.querySelector("#prot" + protid + " [data-id='descr']").textContent = feature_arrays[i][4];

        const proteinPromise = new Promise((resolve, reject) => {
            const loadSubscription = molStarInstances[i].events.loadComplete.subscribe(() => {
                try{
                    molStarInstances[i].visual.select({
                        data: [{
                            // Note: Use label_asym_id (mmCIF standard) instead of struct_asym_id for author labeled chain
                            label_asym_id: newChain,
                            //Author assigned Residue ID          
                            beg_auth_seq_id: newResId,        // Target residue ID start
                            end_auth_seq_id: newResId,        // Target residue ID end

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

                    //Resolve the promise for this specific protein
                    resolve(`Protein ${protid} fully updated and highlighted.`);

                } catch(error){
                    loadSubscription.unsubscribe();
                    reject(error);
                }                
            });

            //Trigger visual update of molstar canvas
            molStarInstances[i].visual.update({ moleculeId: newPdbId, ...viewer_options }, true); //clear previously displayed protein        
        });

        //Push the promise to the array
        molstarUpdatePromises.push(proteinPromise);
    }

    //Wait for all promises to resolve
    try{
        await Promise.all(molstarUpdatePromises);
        //console.log("All Proteins Loaded Successfully");
    } catch (error){
        alert("An error occurred while updating proteins in MolStar");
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
        //console.log(dimdata);

        //Replace "MissingRecord" with n/a in return dimdata json
        for (let i = 0; i < dimdata["features"].length; i++){
            for (let j = 0; j < dimdata["features"][i].length; j++){
                if (dimdata["features"][i][j] === "MissingRecord"){
                    dimdata["features"][i][j] = "n/a";
                }
            }
        }

        await displayProteins(dimdata);
        
        
        
    } catch (error) {
        console.error('Error fetching user data:', error);

        return null;
    }
}

async function fetchCurrentAnnotation(dim){
    let dim_id = dim.slice(1);
    const url = '/user/getannotation/' + dim_id;

    try {
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest', // Ensures Laravel returns JSON
                'Accept': 'application/json'
            }
        });

        if(!response.status === 404){
            alert("Something went wrong! Completed Annotation Missing");
            throw new Error("Completed Annotation Is Missing From Server!");
        }

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const annotation = await response.json();
        //console.log(annotation);
        textarea_form.value = annotation["annotation"];
        score_form.value = annotation["score"];

        //store annotations as previous form data
        previous_score = annotation["score"];
        previous_text = annotation["annotation"];
        
    } catch (error) {
        console.error('Error fetching user data:', error);

        return null;
    }
}

async function submitAnnotation(event){
    if(!enabledInputs){
        return;
    }

    event.preventDefault();//prevent page refresh

    if(selectedDim === null || selectedIsNotAnnotatedDim === null){
        return;
    }

    let url;
    //t is for To DO, c is for completed previously
    if(selectedIsNotAnnotatedDim){
        url = '/user/submitannotation/t' + selectedDim;
    }
    else{
        url = '/user/submitannotation/c' + selectedDim;

        //Check that the current data in form is new and not equal to previously submitted data
        if(previous_text === textarea_form.value && previous_score.toString() === score_form.value){
            form_submit_status.textContent = "Submit a new Annotation";
            return;
        }
    }


    let token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

    const form = event.currentTarget;
    const formData = new FormData(form);

    try{
        let response = await fetch(url, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json'
            },
            body: formData
        });

        //check if session has expired
        if (response.status === 419){
            console.log('CSRF token expired. Attempting to refresh token');
            try{
                const refreshResponse = await fetch('/csrf-token');
                const data = await refreshResponse.json();
                document.querySelector('meta[name="csrf-token"]').content = data.token;//update DOM with new token

                response = await fetch(url,{
                    method: 'POST',
                    headers: {
                        'X-CSRF-TOKEN': data.token,
                        'Accept': 'application/json'
                    },
                    body: formData
                });
            }
            catch (refreshError){
                console.error('Failed to refresh CSRF token:', refreshError);
                return null;
            }
        }

        if (!response.ok) {
            if(response.status === 422){
                form_submit_status.textContent = `Failed to Submit Annotation for Dimension ${selectedDim}. Validation failed: Text may be too long`;
            }

            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        //console.log(data);
        form_submit_status.textContent = `Annotation For Dimension ${selectedDim} Submitted Successfully`;

        //Move Previously UnAnnotated Dimensions to Completed List
        if (selectedIsNotAnnotatedDim){
            selectedIsNotAnnotatedDim = false;

            //Remove from ToDO List
            const list_item = document.querySelector(`#todoList li[data-id="t${selectedDim}"]`);
            if (list_item){
                //console.log("Found li element to be removed");
                list_item.remove();
            }

            //Add to Completed List
            const li = document.createElement('li');
            li.textContent = `Dim ${selectedDim}`;
            li.dataset.id = `c${selectedDim}`;
            li.classList.add('highlight-entry');
            completedList.appendChild(li);
        }

        previous_score = score_form.value;
        previous_text = textarea_form.value;
    }
    catch(error){
        console.error('Error Submitting Annotation:', error);
        return null;
    }

}