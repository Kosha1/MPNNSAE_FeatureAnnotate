<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

use App\Models\User;
use Illuminate\Support\Facades\Hash;

class LoginController extends Controller{

    public function authenticate(Request $request): RedirectResponse{
        $credentials = $request->validate([
            'username' => ['required'],
            'password' => ['required'],
        ]);

        //store ip address and username when checking for rate limiting
        $throttleKey = Str::lower($request->input('username')) . '|' . $request->ip();

        //check if user is rate limited
        if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts = 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'name' => "Too many login attempts. Please try again in $seconds seconds.",
            ])
            ->withInput($request->except('password'));
        }

        if (Auth::attempt($credentials)) {
            RateLimiter::clear($throttleKey);//clear rate limit attempts upon successful login

            $request->session()->regenerate();
 
            return redirect()->intended(route('dashboard.get'));
        }

        //Login Request Has Failed
        RateLimiter::hit($throttleKey, $seconds = 60);//record the invalid attempt for user with rate limiter

        return redirect()->back()
        ->withErrors(['loginerror' => 'Login Credentials Are Incorrect'])
        ->withInput($request->except('password'));
    }

    public function register(Request $request): RedirectResponse{
        //store ip address when checking for rate limiting
        $throttleKey = $request->ip();

        //check if user is rate limited
        if (RateLimiter::tooManyAttempts($throttleKey, $maxAttempts = 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            return back()->withErrors([
                'name' => "Too many incorrect attempts. Please try again in $seconds seconds.",
            ])
            ->withInput($request->except('password', 'password_confirmation'));
        }

        $passcode = config('app.registration_code');#variable in .env configured in config/app.php
        if ($request->input('code') != $passcode){

            //Registration Request Has Failed
            RateLimiter::hit($throttleKey, $seconds = 60);//record the invalid attempt for user with rate limiter

            return redirect()->back()
            ->withErrors(["codeerror" => "The Registration Code Is Incorrect!"])
            ->withInput($request->except('password', 'password_confirmation'));
        }

        
        $info = $request->validate([
            'username' => 'required|string|max:255|unique:users',
            'password' => 'required|string|confirmed',
        ]);

        RateLimiter::clear($throttleKey);//clear rate limit attempts upon successful registration

        $user = User::create([
            'username' => $info['username'],
            'password' => Hash::make($info['password']),
        ]);
        
        Auth::login($user);

        $request->session()->regenerate();

        return redirect()->route('dashboard.get');
    }

    public function logout(Request $request): RedirectResponse{
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login.get');
    }

}

?>