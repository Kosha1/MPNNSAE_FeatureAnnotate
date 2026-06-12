<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SAERetrievalController extends Controller
{
    /**
     * Function should query the completed "rand" indices user has completed
     */
    public function getCompletedDims(Request $request){
        $user = $request->user();

        return response()->json($user->completed_dims);

    }

    /**
     * Function should convert the user's random dim_id to actual one, query csv, and return data
     */
    public function getDimData(Request $request, string $dim_id){
        $user = $request->user();

        $rand_dim_id = (int)$dim_id;//1-indexed dimension

        $true_dim_id = (int) $user->saedim_map[$rand_dim_id - 1];//database array is 0 indexed


        $filename = "top10perdim.csv";
        if (!Storage::disk('local')->exists($filename)) {
            return response()->json(['error' => 'File not found']);
        }

        $filePath = Storage::disk('local')->path($filename);

        $file = new \SplFileObject($filePath, 'r');//backslash calls class from global namespace

        // Set up CSV controls
        $file->setFlags(\SplFileObject::READ_CSV | \SplFileObject::READ_AHEAD | \SplFileObject::SKIP_EMPTY | \SplFileObject::DROP_NEW_LINE);
        $file->setCsvControl(',', '"', '\\');


        $file->seek($true_dim_id - 1);

        return response()->json($file->current());
    }
}
