<?php

namespace App\Models;

use App\Models\Cart;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Product extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'description',
        'price',
        'image',
    ];
    public function carts(): BelongsToMany
    {
      return $this->belongsToMany(Cart::class, 'cart_products')->withPivot('quantity')->withTimestamps();
    }
}
