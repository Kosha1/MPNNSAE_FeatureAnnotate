<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('sae_annotations', function (Blueprint $table) {
            $table->id();
            $table->timestamps();

            // Foreign key to your existing SQLite users table
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            // SAE Dimension index (not randomized!)
            $table->unsignedBigInteger('dim_index');

            $table->unsignedBigInteger('user_rand_dim_index');

            //user's text annotation for dimension
            $table->text('annotation');

            //user's score for dimension
            $table->integer('score');

            // Unique constraint: A user can only have ONE annotation per dimension
            $table->unique(['user_id', 'dim_index']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sae_annotations');
    }
};
