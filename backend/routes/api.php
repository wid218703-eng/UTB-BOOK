<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BookRequestController;
use App\Http\Controllers\CirculationController;
use App\Http\Controllers\StudentController;
use Illuminate\Support\Facades\Route;

// Publik
Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::get('/categories', [BookController::class, 'categories']);
Route::get('/books', [BookController::class, 'index']);
Route::get('/books/{book}', [BookController::class, 'show'])->whereNumber('book');
Route::get('/books/{book}/reviews', [BookController::class, 'reviews'])->whereNumber('book');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Mahasiswa
    Route::middleware('role:mahasiswa')->group(function () {
        Route::get('/me/dashboard', [StudentController::class, 'dashboard']);
        Route::get('/bookings', [StudentController::class, 'bookings']);
        Route::post('/bookings', [StudentController::class, 'book']);
        Route::post('/bookings/{booking}/cancel', [StudentController::class, 'cancelBooking']);
        Route::get('/loans', [StudentController::class, 'loans']);
        Route::post('/loans/{loan}/extend', [StudentController::class, 'extend']);
        Route::get('/fines', [StudentController::class, 'fines']);
        Route::get('/waitlists', [StudentController::class, 'waitlists']);
        Route::post('/waitlists', [StudentController::class, 'joinWaitlist']);
        Route::delete('/waitlists/{waitlist}', [StudentController::class, 'leaveWaitlist']);
        Route::post('/books/{book}/reviews', [StudentController::class, 'review']);
        Route::get('/books/{book}/review-status', [StudentController::class, 'reviewStatus']);
        Route::post('/book-requests', [BookRequestController::class, 'store']);
        Route::get('/book-requests/my', [BookRequestController::class, 'my']);
    });

    // Petugas
    Route::middleware('role:petugas')->prefix('staff')->group(function () {
        Route::get('/stats', [CirculationController::class, 'stats']);
        Route::get('/members', [CirculationController::class, 'members']);
        Route::post('/circulation/scan-member', [CirculationController::class, 'scanMember']);
        Route::post('/circulation/checkout', [CirculationController::class, 'checkout']);
        Route::post('/circulation/return', [CirculationController::class, 'returnBook']);
        Route::get('/loans', [CirculationController::class, 'loans']);
        Route::get('/fines', [CirculationController::class, 'fines']);
        Route::post('/fines/{fine}/pay', [CirculationController::class, 'payFine']);

        Route::post('/books', [BookController::class, 'store']);
        Route::put('/books/{book}', [BookController::class, 'update']);
        Route::post('/books/{book}', [BookController::class, 'update']); // multipart (unggah cover)
        Route::get('/book-requests', [BookRequestController::class, 'index']);
        Route::patch('/book-requests/{bookRequest}', [BookRequestController::class, 'update']);
        Route::post('/books/{book}/copies', [BookController::class, 'addCopies']);
        Route::get('/copies/labels', [BookController::class, 'labels']);
    });
});
