<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\SAEAnnotation;
use App\Models\User;

use Symfony\Component\HttpFoundation\StreamedResponse;

use LimitIterator;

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
        $result = array();

        $user = $request->user();

        $rand_dim_id = (int)$dim_id;//1-indexed dimension

        $true_dim_id = (int) $user->saedim_map[$rand_dim_id - 1];//database array is 0 indexed


        $filename = "top10perdim.csv";
        if (!Storage::disk('local')->exists($filename)) {
            return response()->json(['error' => 'Identifier File not found']);
        }

        $filePath = Storage::disk('local')->path($filename);

        $file = new \SplFileObject($filePath, 'r');//backslash calls class from global namespace

        // Set up CSV controls
        $file->setFlags(\SplFileObject::READ_CSV | \SplFileObject::READ_AHEAD | \SplFileObject::SKIP_EMPTY | \SplFileObject::DROP_NEW_LINE);
        $file->setCsvControl(',', '"', '\\');


        $file->seek($true_dim_id - 1);

        $result["identifiers"] = $file->current();
        $result["features"] = array();

        //Query the Identifier features csv
        $filename = "top10perdim_features.csv";
        if (!Storage::disk('local')->exists($filename)) {
            return response()->json(['error' => 'Feature File not found']);
        }
        $filePath = Storage::disk('local')->path($filename);
        $file = new \SplFileObject($filePath, 'r');//backslash calls class from global namespace
        // Set up CSV controls
        $file->setFlags(\SplFileObject::READ_CSV | \SplFileObject::READ_AHEAD | \SplFileObject::SKIP_EMPTY | \SplFileObject::DROP_NEW_LINE);
        //Calculate the target lines to read
        $start_line = ($true_dim_id - 1) * 10 + 1;//+1 since the first line is the header, true SAE dims are 1-indexed
        $limit = 10;

        $limitedFile = new LimitIterator($file, $start_line, $limit);
        foreach($limitedFile as $row){
            $result["features"][] = $row;
        }


        return response()->json($result);
    }

    /**
     * Function should return the currently stored text annotation and score for the clicked on completed dimension
     */
    public function getDimAnnotation(Request $request, string $dim_id){
        $user = $request->user();
        $rand_dim_id = (int)$dim_id;//1-indexed dimension
        $true_dim_id = (int) $user->saedim_map[$rand_dim_id - 1];//database array is 0 indexed

        //Fetch the text annotation and score for this dimension from the model
        $annotation = $user->annotations()->where('dim_index', $true_dim_id)->first(['annotation', 'score']);

        if(!$annotation){
            return response()->json(['error' => "Annotation Missing"], 404);
        }

        return response()->json([
            'annotation' => $annotation->annotation,
            'score' => $annotation->score,
        ]);
    }

    /**
     * Write the submitted annotation (with the true dim_id) to database
     * $dim_id argument has 't' or 'c' char before dimension number (ToDO vs Completed)
     */
    public function submitAnnotation(Request $request, string $dim_id){
        $user = $request->user();
        $rand_dim_id = (int)substr($dim_id, 1);//1-indexed dimension
        $true_dim_id = (int) $user->saedim_map[$rand_dim_id - 1];//database array is 0 indexed

        $validated = $request->validate([
            'description' => 'required|string|max:300',
            'score' => 'required|integer|min:1|max:5'
        ]);

        SAEAnnotation::updateOrCreate(
            [
                'user_id'   => $user->id, // Automatically pull the authenticated user's ID
                'dim_index' => $true_dim_id,
            ],
            [
                'annotation' => $validated['description'],
                'score'      => $validated['score'],
                'user_rand_dim_index' => $rand_dim_id,
            ]
        );


        //If dimension was previously Not Annotated, insert the RANDOM Dimension Id to User's Completed Dims Array
        if($dim_id[0] == 't'){
            $completed_dims = $user->completed_dims;
            $completed_dims[] = $rand_dim_id;
            $user->completed_dims = $completed_dims;
            $user->save();
        }

        return response()->json(['status'=>'Annotation Submitted Successfully']);

    }

    /**
     * Download a CSV file containing Annotations for all SAE Dimensions for a specific user
     */
    public function getUserAnnotations(Request $request, string $user_id): StreamedResponse{
        $username = User::where('id', $user_id)->value('username');

        //CSV filename and headers
        $fileName = "sae_annotations_{$username}.csv";
        $headers = [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        //stream the response
        return response()->stream(function () use ($user_id) {
            // Open PHP output stream
            $file = fopen('php://output', 'w');

            // Add the CSV headers
            fputcsv($file, ['Dimension', 'UserRandDimension', 'Score', 'Annotation']);

            // Use chunking to keep memory usage low
            SAEAnnotation::where('user_id', $user_id)
                ->select('dim_index', 'user_rand_dim_index', 'score', 'annotation')
                ->chunk(500, function ($annotations) use ($file) {
                    foreach ($annotations as $row) {
                        fputcsv($file, [
                            $row->dim_index,
                            $row->user_rand_dim_index,
                            $row->score,
                            $row->annotation,
                        ]);
                    }
                });

            // Close the stream
            fclose($file);
        }, 200, $headers);
    }
}
