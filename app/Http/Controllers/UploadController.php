<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Intervention\Image\Facades\Image;

class UploadController extends Controller
{
    public function uploadImage(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048', // 2MB max
            'product_id' => 'required|exists:products,id'
        ]);

        if ($request->hasFile('image')) {
            $image = $request->file('image');

            // Generar nombre único
            $filename = time() . '_' . Str::random(10) . '.' . $image->getClientOriginalExtension();

            // Guardar en storage/app/public/products
            $path = $image->storeAs('products', $filename, 'public');

            // Crear diferentes tamaños
            $this->resizeAndSave($image->getRealPath(), $path);

            // Actualizar producto
            $product = Product::find($request->product_id);
            $product->update(['image' => $path]);

            return response()->json([
                'message' => 'Imagen subida exitosamente',
                'image_url' => asset('storage/' . $path),
                'path' => $path,
                'sizes' => [
                    'thumb' => asset('storage/products/thumb_' . $filename),
                    'medium' => asset('storage/products/medium_' . $filename),
                    'large' => asset('storage/products/large_' . $filename)
                ]
            ]);
        }

        return response()->json(['error' => 'No se encontró archivo'], 400);
    }

    private function resizeAndSave($filePath, $originalPath)
    {
        $image = Image::make($filePath);

        // Crear diferentes tamaños
        $sizes = [
            'thumb' => [150, 150],
            'medium' => [300, 300],
            'large' => [800, 600]
        ];

        foreach ($sizes as $size => $dimensions) {
            $resized = $image->fit($dimensions[0], $dimensions[1]);
            $filename = $size . '_' . basename($originalPath);
            $resized->save(storage_path('app/public/products/' . $filename));
        }
    }

    public function uploadMultipleImages(Request $request)
    {
        $request->validate([
            'images.*' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
            'product_id' => 'required|exists:products,id'
        ]);

        $uploadedImages = [];
        $product = Product::find($request->product_id);

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $filename = time() . '_' . Str::random(10) . '.' . $image->getClientOriginalExtension();
                $path = $image->storeAs('products', $filename, 'public');

                $this->resizeAndSave($image->getRealPath(), $path);

                $uploadedImages[] = [
                    'filename' => $filename,
                    'path' => $path,
                    'url' => asset('storage/' . $path),
                    'sizes' => [
                        'thumb' => asset('storage/products/thumb_' . $filename),
                        'medium' => asset('storage/products/medium_' . $filename),
                        'large' => asset('storage/products/large_' . $filename)
                    ]
                ];
            }

            // Opcional: Guardar múltiples imágenes en una tabla separada
            // Image::create(['product_id' => $product->id, 'path' => $path]);

            return response()->json([
                'message' => 'Imágenes subidas exitosamente',
                'images' => $uploadedImages,
                'count' => count($uploadedImages)
            ]);
        }

        return response()->json(['error' => 'No se encontraron archivos'], 400);
    }
}
