<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class UploadFileController extends Controller
{
    public function index(Request $request): SymfonyResponse
    {
        $destination = $request->input('path', 'uploads');

        if (!is_dir(public_path($destination))) {
            @mkdir(public_path($destination), 0777, true);
        }

        if ($request->hasFile('images')) {
            $image = $request->file('images');
            $error = globaleFunction::verifImage($image, $request);
            if (!empty($error)) {
                return response($error, 422);
            }
            $storedName = $image->getClientOriginalName();
            $image->move(public_path($destination), $storedName);
            $publicPath = '/' . trim($destination, '/\\') . '/' . $storedName;
            return response()->json(['path' => $publicPath, 'type' => 'image']);
        }

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $error = globaleFunction::verifCv($file, $request);
            if (!empty($error)) {
                return response($error, 422);
            }
            $storedName = $file->getClientOriginalName();
            $file->move(public_path($destination), $storedName);
            $publicPath = '/' . trim($destination, '/\\') . '/' . $storedName;
            return response()->json(['path' => $publicPath, 'type' => 'file']);
        }

        return response('Aucun fichier fourni', 400);
    }
}


