<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


/**
 * Model class should automatically refer to sae_annotations table based on Laravel naming conventions
 */
class SAEAnnotation extends Model
{
    // Explicitly define the table name
    protected $table = 'sae_annotations';

    protected $fillable = [
        'user_id',
        'dim_index',
        'user_rand_dim_index',
        'annotation',
        'score',
    ];

    // Relationship back to the user
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
