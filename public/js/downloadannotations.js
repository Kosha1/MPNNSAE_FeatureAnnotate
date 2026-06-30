const download_form = document.getElementById('downloadForm');
const user_select = document.getElementById('user-select');

download_form.addEventListener('submit', downloadSAEAnnotations);

async function downloadSAEAnnotations(event){
    event.preventDefault();//prevent page refresh

    const user_id = user_select.value;
    const username = user_select.text;
    const url = '/getuserannotations/' + user_id;
    const filename = `sae_annotations_${username}.csv`;

    //Create temporary hidden link for download
    const link = document.createElement('a');
    link.href = url;
    link.style.display = 'none';

    link.setAttribute('download', filename);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}