<!DOCTYPE html>
<html lang="en">
<html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <title>Dashboard</title>

        <link rel="stylesheet" href="{{ asset('css/styles.css') }}">
        <link rel="stylesheet" href="{{ asset('css/dashboard.css') }}">
        <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">


        <!-- Load Mol* CSS -->
        <link rel="stylesheet" type="text/css" href="https://cdn.jsdelivr.net/npm/pdbe-molstar@latest/build/pdbe-molstar-light.css"/>
        <!-- Load Mol* JS -->
        <script type="text/javascript" src="https://cdn.jsdelivr.net/npm/pdbe-molstar@latest/build/pdbe-molstar-plugin.js"></script>

    </head>
    <body>

        <div class="top-bar">
            <h2 style="margin:0">SAE Feature Annotation Dashboard</h2>
            <p style="margin:0"><strong><a href=" {{ route('downloadannotations.get') }}">Download Annotations</a></strong></p>

            <div class="logout-group">
                <p style="margin:0">You are logged in, {{ auth()->user()->username }}</p>

                <form class="logout-button" id="logout-form" action="{{ route('logout.post') }}" method="POST">
                    @csrf
                    <input type="submit" value="Logout"/>
                </form>
            </div>
        </div>
        

        <div class="sae-content">
            <div class="task-section">
                <div class="list-box">
                    <p><b>To Do</b></p>
                    <ul id="todoList" class="task-list">
                        <!-- Items are generated dynamically -->
                    </ul>
                </div>

                <div class="list-box">
                    <p><b>Completed</b></p>
                    <ul id="completedList" class="task-list">
                        <!-- Items are generated dynamically -->
                    </ul>
                </div>
            </div>

            <div class="protein-content">
                <div class='protein-grid'>
                    {{-- Each protein-item will have its protein-render class--}}
                    <div class="protein-item" id="prot1">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot2">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot3">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot4">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot5">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot6">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot7">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot8">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot9">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                    <div class="protein-item" id="prot10">
                        <div class="protein-render"></div>
                        <div class="protein-text"></div>
                    </div>
                </div>
            </div>  
        </div>

        <div class="annotate-section">
            <form id="annotateForm">
                <div class="vert-form-group">
                    <label for="description">Enter Annotation</label>
                    <textarea id="descriptionAnnotate" name="description" placeholder="Annotation" required></textarea>
                </div>

                <div class="vert-form-group">
                    <label for="score">Enter Score</label>
                    <select name="score" id="annotateScore" required>
                        <option value="" disabled selected hidden>Select Score</option>
                        <option value="5">5 (High Confidence)</option>
                        <option value="4">4 (Good Confidence)</option>
                        <option value="3">3 (Fair Confidence)</option>
                        <option value="2">2 (Low Confidence)</option>
                        <option value="1">1 (No Confidence)</option>
                    </select>
                </div>

                <div class="vert-form-group">
                    <span class="label-spacer" aria-hidden="true">Spacer</span>
                    <button type="submit">Submit</button>
                </div>
            </form>
            <p><strong>Annotation Submission Status: <span id="formstatus"></span></strong></p>
        </div>

        <div id="instructions">
            <p>
                Click on a dimension in the tables <br>
                When a dimension is selected, use ArrowUp and ArrowDown to go up and down <br>
                Press z to switch between tables
            </p>
        </div>

        <div id="loading-overlay">
            <div class="spinner"></div>
        </div>

        <script src="{{ asset('js/dashboard.js')}}"></script>
    </body>

</html>