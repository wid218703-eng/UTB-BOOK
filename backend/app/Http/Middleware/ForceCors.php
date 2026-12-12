<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
class ForceCors {
    public function handle(Request $request, Closure $next) {
        if ($request->isMethod("OPTIONS")) {
            return response("", 200)
                ->header("Access-Control-Allow-Origin", "*")
                ->header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
                ->header("Access-Control-Allow-Headers", "*");
        }
        $response = $next($request);
        $response->headers->set("Access-Control-Allow-Origin", "*");
        $response->headers->set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
        $response->headers->set("Access-Control-Allow-Headers", "*");
        return $response;
    }
}
