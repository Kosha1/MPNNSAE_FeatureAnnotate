<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>SAE Annotation Registration</title>

    <link rel="stylesheet" href="{{ asset('css/styles.css') }}">
    <link rel="shortcut icon" type="image/x-icon" href="{{ asset('favicon.ico') }}">

  </head>
  <body>
        <a href="{{ route('base') }}">Home Page</a>
        <h1 class="center-text">Registration</h1>
        <p class="center-text">Due to sensitive contents of this website, only authorized individuals can create accounts</p>
        
        <p class="center-text">Registration Code Required</p>

        
        <form id="login-form" class="login-text" action="{{ route('register.post') }}" method="POST">
            @csrf
            <label for="username">Registration Code</label><br>
            <input type="text" autocomplete="off" id="code" name="code" placeholder="Code"><br>
            <label for="username">Create User Name</label><br>
            <input type="text" autocomplete="off" id="username" name="username" placeholder="User name" value="{{ old('username') }}"><br>
            <label for="password">Create Password</label><br>
            <input type="password" autocomplete="off" id="password" name="password" placeholder="Password"><br>
            <label for="password_confirmation">Confirm Password</label><br>
            <input type="password" autocomplete="off" id="password_confirmation" name="password_confirmation" placeholder="Confirm Password"><br>
            <input type="checkbox" onclick="togglePasswordVisibility()"> <span class='toggle-pass-text'>Show Password</span> <br>
            <input type="submit" value="Create Account" />

            @if ($errors->any())
                <span style="display:block; color: red;"><strong>{{ $errors->first() }}</strong></span>
            @endif
            
        </form>
        
  </body>

  <script>
    function togglePasswordVisibility(){
      const input = document.getElementById("password");
      const input_confirm = document.getElementById("password_confirmation");
      if(input.type === "password"){
        input.type = "text";
        input_confirm.type = "text";
      }
      else{
        input.type = "password";
        input_confirm.type = "password";
      }
    }
  </script>

</html>