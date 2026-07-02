<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\LoginController;
use App\Http\Controllers\SAERetrievalController;
use App\Models\User;

Route::get('/', function () {
    return view('welcome');
})->name('base');

Route::get('/info', function () {
    return view('info');
})->name('info.get');

Route::get('/register', function () {
    return view('register.get');
});

//Middleware Alias registered in bootstrap/app.php
Route::middleware(['ensureUserLogIn'])->group(function () {
    Route::get('/dashboard', function () {
        return view('dashboard');
    })->name('dashboard.get');

    Route::get('/downloadannotations', function(){
        $users = User::select('id', 'username')->get();

        return view('downloadannotations', compact('users'));
    })->name('downloadannotations.get');

    //User requests to SAERetrievalController
    Route::get('/user/completeddims', [SAERetrievalController::class, 'getCompletedDims']);
    Route::get('/user/getdimdata/{dim_id}', [SAERetrievalController::class, 'getDimData']);
    Route::get('/user/getannotation/{dim_id}', [SAERetrievalController::class, 'getDimAnnotation']);
    Route::get('/getuserannotations/{user_id}', [SAERetrievalController::class, 'getUserAnnotations']);

    Route::post('/user/submitannotation/{dim_id}', [SAERetrievalController::class, 'submitAnnotation']);
});

Route::middleware(['ensureGuest'])->group(function () {
    Route::get('/login', function () {
        return view('login');
    })->name('login.get');

    
    Route::get('/register', function () {
        return view('register');
    })->name('register.get');

    
});

Route::get('/csrf-token', function () {
    return response()->json(['token' => csrf_token()]);
});

Route::post('/login', [LoginController::class, 'authenticate'])->name('login.post');
Route::post('/logout', [LoginController::class, 'logout'])->name('logout.post');
Route::post('/register', [LoginController::class, 'register'])->name('register.post');


