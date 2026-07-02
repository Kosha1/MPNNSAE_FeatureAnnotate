<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>SAE Annotate Login</title>

    <link rel="stylesheet" href="{{ asset('css/styles.css') }}">
    <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">

  </head>
  <body>
        <a href="{{ route('base') }}">Home Page</a>

        <h1 class="center-text">ProteinMPNN SAE Feature Annotation</h1>
        <p class="login-text">Login Below</p>
        <p class="center-text"><a href="{{ route('register.get') }}">Don't Have An Account? Register Here</a></p>

        
        <form id="login-form" class="login-text" action="{{ route('login.post') }}" method="POST">
            @csrf
            <label for="username">User Name</label><br>
            <input type="text" autocomplete="off" id="username" name="username" placeholder="User name" value="{{ old('username') }}"><br>
            <label for="password">Password</label><br>
            <input type="password" autocomplete="off" id="password" name="password" placeholder="Password"><br>
            <input type="checkbox" onclick="togglePasswordVisibility()"> <span class='toggle-pass-text'>Show Password</span> <br>
            <input type="submit" value="Login" />
            @if ($errors->any())
                <span style="display:block; color: red;"><strong>{{ $errors->first() }}</strong></span>
            @endif
        </form>        
  </body>

  <script>
    function togglePasswordVisibility(){
      const input = document.getElementById("password");
      if(input.type === "password"){
        input.type = "text";
      }
      else{
        input.type = "password";
      }
    }
  </script>
</html>