<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ResultadoApiController;
use App\Http\Controllers\Api\ParticipanteApiController;
use App\Http\Controllers\Api\CampeonatoApiController;
use App\Http\Controllers\Api\CategoriaApiController as ApiCategoriaApiController;
use App\Http\Controllers\Api\FranjasApiController;
use App\Http\Controllers\Api\PatrocinadorApiController;
use App\Http\Controllers\Api\TandaApiController;
use App\Http\Controllers\Api\CompeticionApiController;
use App\Http\Controllers\Api\PenalizacionesController;
use App\Models\Campeonato;
use App\Models\Participante;
use App\Models\Patrocinador;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

 // 📌 Rutas exclusivas para admin
 Route::middleware(['ability:manage-all'])->group(function () {

});

 // 📌 Rutas exclusivas para jueces
 Route::middleware(['ability:manage-results'])->group(function () {

 });

//Zona para Tandas
Route::match(['put', 'patch'], '/tanda/{id}', [TandaApiController::class, 'update']);
Route::patch('insertarPepitas/{tanda}', [TandaApiController::class, 'insertarPepitas']);   // insertar pepitas. Se envía 'numero_pepitas' en el body
Route::get('publicarTanda/{tanda}', [TandaApiController::class, 'publicarTanda']);

Route::get('numeroPepitas/{tanda}',[TandaApiController::class,'sacarPepitas']);

//Zona para Patrocinador
Route::get('patrocinadores',[PatrocinadorApiController::class,'index']);
Route::post('/crearPatrocinador',[PatrocinadorApiController::class,'store']);
Route::put('/patrocinador/{id}', [PatrocinadorApiController::class, 'update']);


//Zona para Franja
Route::post('/crearFranja',[FranjasApiController::class,'store']);
Route::post('/generaTandas/{id}',[CampeonatoApiController::class,'generarTandas']);
Route::get('franjas/{campeonato_id}', [FranjasApiController::class, 'getFranjas']);
Route::patch('/franja/{id}', [FranjasApiController::class, 'update']);
Route::get('listarFranjas/{campeonato}', [FranjasApiController::class, 'index']);
Route::get('eliminarHorario/{campeonato}', [FranjasApiController::class, 'eliminarTandasYPatrocinadores']);  // eliminar horario antes de modificarlo en make it real

Route::post('actualizarFranjasRondas',[FranjasApiController::class,'actualizarFranjaYTanda']);

//Zona para Campeonato
Route::post('/crearCampeonato',[CampeonatoApiController::class,'store']);

Route::get('campeonatos', [CampeonatoApiController::class, 'index']);

Route::get('campeonatos/{campeonato}', [CampeonatoApiController::class, 'show']);

Route::get('campeonatos/crearCompeticiones/{campeonato}', [CampeonatoApiController::class, 'crearCompeticiones']);  //??

Route::get('infoPrimeraRonda/{campeonato}', [CampeonatoApiController::class, 'getInfoPrimeraRonda']);
Route::put('campeonatos/{campeonato}', [CampeonatoApiController::class, 'update']);
Route::patch('campeonatos/{campeonato}', [CampeonatoApiController::class, 'update']);
Route::get('campeonatoActivo',[CampeonatoApiController::class,'getCampeonatoActivo']);



Route::get('crearRondasCompeticiones/{campeonato}/{num_participantes}/{competicion}', [CampeonatoApiController::class, 'crearRondasCompeticiones']);  //pruebas localhost

Route::post('/competiciones/{campeonato_id}', [CampeonatoApiController::class, 'crearCompeticion']);
Route::delete('/borrarCampeonato/{campeonato_id}', [CampeonatoApiController::class, 'destroy']);

Route::get('crearRondasCompeticiones/{campeonato}', [CampeonatoApiController::class, 'crearRondasCompeticiones']); //solo pruebas localhost
Route::post('/competiciones/{campeonato_id}', [CampeonatoApiController::class, 'crearCompeticion']);
Route::post('activarCampeonato/{campeonato}', [CampeonatoApiController::class, 'activarCampeonato']);
//Participantes

Route::get('participantes',[ParticipanteApiController::class, 'index']);

//Zona para categorias
Route::get('/categorias',[ApiCategoriaApiController::class,'index']); // todas las categorias
Route::get('/categorias/{id}',[CampeonatoApiController::class,'getCategorias']); // todas las categorias dentro de un campeonato
Route::get('numeroParticipantesPorCampeonato/{id}', [ParticipanteApiController::class, 'obtenerNumeroParticipantes']);
Route::get('/participantesPorPais/{id}',[ParticipanteApiController::class,'obtenerNumeroParticipantesPorCampeonatoPorPais']);
Route::get('/participantesPorRegion/{id}',[ParticipanteApiController::class,'obtenerNumeroParticipantesPorRegion']);
Route::get('categoriasConDatos/{campeonato}', [ApiCategoriaApiController::class, 'getCategoriasConDatos']);


//Competiciones

Route::patch('competicion/{competicion}', [CompeticionApiController::class, 'update']);
Route::get('getCompeticiones/{campeonato_id}', [CompeticionApiController::class, 'getCompeticionesPorCampeonato']);
Route::get('/campeonatos/{campeonatoId}/competicion/{competicionId}', [CompeticionApiController::class, 'getNombreCompeticion']);
Route::delete('competiciones/{campeonato}', [CompeticionApiController::class, 'eliminarCompeticiones']);  // Eliminar competiciones antes de actualizar customization

Route::get('getCompeticiones/{campeonato_id}', [CompeticionApiController::class, 'getCompeticionesPorCampeonato']); //no
Route::get('competiciones/{competicion}', [CompeticionApiController::class, 'show']);
Route::get('competicionesPorCampeonato/{campeonato}', [CompeticionApiController::class, 'index']); //valido


//Clasificacion

//Route::get('resultados/{id}',[ResultadoApiController::class,'sacarResultados']);


Route::get('competiciones/{competicion}', [CompeticionApiController::class, 'show']);
Route::get('competicionesPorCampeonato/{campeonato}', [CompeticionApiController::class, 'index']);
Route::get('/competiciones/{campeonato}/{competicion}', [CompeticionApiController::class, 'porCampeonatoYCompeticion']);



//Resultados

Route::get('asignarGrupoYCajones/{ronda_competicion}', [ResultadoApiController::class, 'asignarGruposATandas']);

Route::get('calcularResultado/{ronda_competicion}', [ResultadoApiController::class, 'mostrarResultado']);

Route::get('resultados/{tanda}/{ronda_competicion}', [ResultadoApiController::class, 'getResultadosPorTandaYRondaCompeticion']);

Route::post('insertarResultados', [ResultadoApiController::class, 'insertarResultados']); // Inserta resultados de una tanda, en el body se envia array con los ids de los resultados
Route::post('publicarProgreso/{ronda_competicion}', [ResultadoApiController::class, 'publicarProgreso']);

//Penalizaciones

Route::get('penalizaciones',[PenalizacionesController::class,'index']);

Route::post('insertarPenalizaciones', [ResultadoApiController::class, 'insertarPenalizaciones']);

//Penalizaciones

Route::get('penalizaciones',[PenalizacionesController::class,'index']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout'])->middleware('auth:sanctum');

Route::get('/imagenes', [CampeonatoApiController::class, 'listarImagenes']);
Route::get('/imagenes/{filename}', [CampeonatoApiController::class, 'mostrarImagen']);




