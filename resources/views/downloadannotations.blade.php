<!DOCTYPE html>
<html lang="en">
<html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <title>Download Annotations</title>

        <link rel="stylesheet" href="{{ asset('css/styles.css') }}">
        <link rel="stylesheet" href="{{ asset('css/dashboard.css') }}">
        <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">

    </head>

    <body>

        <div class="top-bar">
            <h2 style="margin:0">SAE Annotation Downloads</h2>

            <p style="margin:0"><strong><a href=" {{ route('dashboard.get') }}">SAE Dashboard</a></strong></p>

            <div class="logout-group">
                <p style="margin:0">You are logged in, {{ auth()->user()->username }}</p>

                <form class="logout-button" id="logout-form" action="{{ route('logout.post') }}" method="POST">
                    @csrf
                    <input type="submit" value="Logout"/>
                </form>
            </div>
        </div>

        <p>Download a CSV file containing all SAE annotations that a specific user made</p>

        <div>
            <form id="downloadForm">
                <label for="user-select"><strong>Select User:</strong></label>
                <select name="user_id" id="user-select" required>
                    <option value="" disabled selected>Choose User</option>
                    @foreach ($users as $user)
                        <option value="{{ $user->id }}">
                            {{ $user->username }}
                        </option>
                    @endforeach
                </select>

                <button type="submit">Download Annotations</button>
            </form>
        </div>

        <script src="{{ asset('js/downloadannotations.js')}}"></script>
    </body>
</html>