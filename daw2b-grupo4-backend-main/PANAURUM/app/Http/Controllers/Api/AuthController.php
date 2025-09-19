<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Controller;
use App\Models\User;


class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if (!Auth::attempt($credentials)) {
            return response()->json(['message' => 'Credenciales incorrectas'], 401);
        }

        $user = Auth::user();
        $tokenName = 'authToken';

        // Definir abilities según el rol del usuario
        $abilities = [];
        if ($request->user()->hasRole('admin')) {
            $abilities = ['manage-all'];
        } elseif ($request->user()->hasRole('juez')) {
            $abilities = ['manage-results'];
        }

        // Generar el token con abilities
        $token = $request->user()->createToken($tokenName, $abilities)->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Sesión cerrada']);
    }
}
