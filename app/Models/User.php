<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'username'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'saedim_map' => 'array',
            'completed_dims' => 'array',
        ];
    }


    /**
     * booted() method of model
     */
    protected static function booted(): void
    {
        /**
         * creating() event fires before a new user record is written to database
         */
        static::creating(function (User $user) {
            //Randomize the SAE dimensions for each user
            $sae_length = 256;
            $rand_length = 10;

            //The true dimensions of the 10 random cases haves values 257-266

            $sae_id_array = range(1, $sae_length+$rand_length);
            shuffle($sae_id_array);
            
            $user->saedim_map = $sae_id_array;

            //initialize empty completed array
            $completed = array();
            $user->completed_dims = $completed;
        });
    }


    public function annotations(): HasMany
    {
        return $this->hasMany(SAEAnnotation::class, 'user_id');
    }
}
