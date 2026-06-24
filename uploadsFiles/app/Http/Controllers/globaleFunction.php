<?php

namespace App\Http\Controllers;
use Illuminate\Support\Facades\Redirect;

use Illuminate\Http\Request;
use DB;

class globaleFunction
{
 
   
    
    public static function uploadImage($image,$request,$url,$titre)
    {
      $image = $request->file('images');
      $titre_image = str_replace(" ", "_", $titre);
      $imageName = $titre_image . time() . '.' . $request->images->extension();
      $image->move(public_path($url), $imageName); 
      return $imageName;
    }


    public static function uploadVideo($image,$request,$url,$titre)
    {
      $video = $request->file('videos');
      $titre_video = str_replace(" ", "_", $titre);
      $videoName = $titre_video . time() . '.' . $request->videos->extension();
      $video->move(public_path($url), $videoName); 
      return $videoName;
    }


    public static function verifImage($image,$request)
    {
        $ret="";
        if ($request->has('images')) {
        if ($image->extension() == 'jpg' || $image->extension() == "png" || $image->extension() == "jpeg" || $image->extension() == "webp") {
            if (!$request->has('images')) {
                $image = $request->file('images');
                        if ($image->getSize() <= 2048000) {
                    
                } else {
                    $ret .= "Image trop volumineuse (max 2 Mo)<br>";
                }
            }
        } else {
            $ret .= "Format d'image invalide ".$image->extension()."<br>";
        }
    }else{
        $ret.="Image obligatoire <br>";
    }
    return $ret;}

    public static function verifVideo($video,$request)
    {
        $ret="";
        if ($request->has('videos')) {
        if ($video->extension() == 'mp4') {
            if (!$request->has('videos')) {
                $image = $request->file('videos');
                      
            }
        } else {
            $ret .= "Format vidéo invalide <br>";
        }
    }else{
        $ret.="Vidéo obligatoire <br>";
    }
    return $ret;}



    public static function uploadCv($cv,$request,$url,$titre)
    {
      $cv = $request->file('file');
      $titre_cv = str_replace(" ", "_", $titre);
      $cvName = $titre_cv . time() . '.' . $request->file->extension();
      $cv->move(public_path($url), $cvName); 
      return $cvName;
    }
    public static function verifCv($video,$request)
    {
        $ret="";
        if ($request->has('file')) {
        if ($video->extension() == 'pdf' || $video->extension() == 'word' || $video->extension() == 'png' 
        || $video->extension() == 'jpeg' || $video->extension() == 'jpg') {
            if ($video->getSize() > 5 * 1024 * 1024) { // 5 Mo en octets
                $ret .= "Le fichier ne doit pas dépasser 5 Mo.<br>";
            }
            if (!$request->has('file')) {
                $image = $request->file('file');
                      
            }
        } else {
            $ret .= "Format cv invalide <br>";
        }
    }else{
        $ret.="cv obligatoire <br>";
    }
    return $ret;}
    
    
}

?>