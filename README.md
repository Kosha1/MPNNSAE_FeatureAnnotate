# ProteinMPNN Sparse Autoencoder Annotation Tool
### Setting Up Laravel Project
The steps are exactly the same as cloning any laravel project from GitHub
1. `git clone URL` (This repository is setup as a template so there are multiple ways to acheive this)
1. Set working directory to project directory
1. `composer install`
1. `cp .env.example .env`
1. Modify .env (Set the registration code)
1. `php artisan key:generate`
1. `touch database/database.sqlite`
1. `php artisan migrate`


### Project Specifications
- Laravel 13
- SQLite database

## Website Information

<h3>Registering and Logging In</h3>

<ul>
    <li>Users must create an account in order to use this tool</li>
    <ul>
        <li>A unique CASE SENSITIVE username is required</li>
        <li>There is no Forgot My Password functionality. Your account will be lost forever</li>
        <li>There are no cybersecurity guarantees for this website. DO NOT use an actual password that you have for important accounts</li>
    </ul>

<li>A registration code is required upon account creation to prevent unauthorized use</li>
<ul>
    <li>If you do not know how to obtain the registration code, you are an unauthorized user</li>
</ul>
</ul>
    
<h3>SAE Dimensions </h3>
<ul>
    <li>This web tool is currently configured for 1 SAE trained on the 3rd Encoder Layer embeddings of ProteinMPNN</li>
    <li>The SAE expansion size is 2, which means there are 128 * 2 = 256 dimensions</li>
    <li>This website displays the 10 proteins that had the 10 highest activation values for a specific SAE dimension</li>
    <ul>
        <li>NOTE: ProteinMPNN uses individual amino acid residues as tokens. Thus, the word "protein" used above actually means
            the top 10 amino acid residues that had the highest activation values. Each visualization represents a specific amino acid residue
        </li>
    </ul>
    <li>There are 10 "random" dimensions included for user annotation. A random set of 10 "residues" was chosen for display for each of
        these random dimensions. Thus, there are a total of 266 dimensions to annotate
    </li>
    <li>The SAE dimension numbers that each user sees are randomized: User A's dimension 5 is different from User B's dimension 5 and does
        not represent the "true" dimension 5 of the SAE. This also means that the user is unaware which SAE dimensions are random
    </li>
</ul>

<h3>Using the Website </h3>

<ul>
    <li>Upon login, the user will be shown their annotation dashboard</li>
    <li>Dimension Tables:</li>
    <ul>
        <li>There are two lists on the left side of the screen showing the dimensions that the user has not
            and has annotated respectively </li>
        <li>The user can click on any dimension number in the list to select it and display its information</li>
        <li>When a dimension is selected, the user can press the UpArrow and DownArrow keys to select the dimension above or below
            in the same table
        </li>
        <li>When a dimension is selected, the user can press the z key to select the first dimension in the other table</li>
    </ul>

<li>Protein Grid:</li>
<ul>
    <li>There is a grid of 10 cells that show the proteins in which the top 10 residues are located in</li>
    <li>Below the protein visualization, there is some textual information that displayes:</li>

<ul>
    <li>PDB id</li>
    <li>Chain id</li>
    <li>Residue number in the chain</li>
    <li>Amino acid identity of the residue</li>
    <li>Secondary structure the amino acid residue is in</li>
    <li>The solvent accessibility value of the residue</li>
    <li>A description of the protein/chain NOTE: This is often absent</li>
</ul>
</ul>

<li>Annotation Form:</li>
    <ul>
        <li>The form contain a textual description (500 chars max) and a numerical score (1-5) representing confidence.
            Both fields are required
        </li>
    </ul>

<li>Downloading Annotations:</li>
<ul>
    <li>The user can download the completed annotations of any other user as a CSV file</li>
    <li>The CSV file columns are: True SAE Dimension id, User's Randomized Dimension id, Confidence Score, 
        Text Annotation
    </li>
    <li>The downloaded file is named sae_annotations_username.csv</li>
</ul>
</ul>