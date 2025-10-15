const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const app = express()
app.use(express.json())
//joining db file//
const dbpath = path.join(__dirname, 'moviesData.db')
let db = null

//connecting database and server //
const initilizeDBandServer = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server running at http://localhost:3000/')
    })
  } catch (e) {
    console.log('DBerror:${e.message}')
    process.exit(1)
  }
}

initilizeDBandServer()

//api 1 returning list of all movies //


app.get('/movies/', async (request, response) => {
  const getMoviesQuery = `
    SELECT 
      movie_name AS movieName
    FROM
      movie;
  `;
  const movieArray = await db.all(getMoviesQuery);
  response.send(movieArray);
});

//api2 creating new movie in the movie table//

app.post('/movies/', async (request, response) => {
  const {directorId, movieName, leadActor} = request.body
  const PosMoivequery = `
  INSERT INTO
  movie(director_id,movie_name,lead_actor)
  VALUES(${directorId},'${movieName}','${leadActor}')`
   await db.run(PosMoivequery)
  response.send('Movie Successfully Added')
})

//API3 returning movies based on id//
app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const getmovieIDQuery = `SELECT 
  movie_id AS movieId,
  director_id AS directorId,
  movie_name AS movieName,
  lead_actor as leadActor
  FROM 
  movie
  WHERE 
  movie_id=${movieId}`
  const movieIDArray = await db.get(getmovieIDQuery)
  response.send(movieIDArray)
})

//api 4 Updates the details of a movie in the movie table based on the movie ID//

app.put('/movies/:movieId/', async (request, response) => {
  const {directorId, movieName, leadActor} = request.body
  const {movieId} = request.params
  const UpdatedMovieQuery = `
  UPDATE 
  movie
  SET
  director_id=${directorId},
  movie_name='${movieName}',
  lead_actor='${leadActor}'
  where movie_id='${movieId}'`
  await db.run(UpdatedMovieQuery)
  response.send('Movie Details Updated')
})

//API 5 Deletes a movie from the movie table based on the movie ID//

app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const deleteMovieQuery = `DELETE FROM movie WHERE movie_id='${movieId}';`
  await db.run(deleteMovieQuery)
  response.send('Movie Removed')
})

//Returns a list of all directors in the director table//

app.get('/directors/', async (request, response) => {
  const getdirectorsQuery = `
  SELECT 
  director_id AS directorId,
  director_name AS directorName
  FROM
  director
  ORDER BY 
  director_id`
  const directorArray = await db.all(getdirectorsQuery)
  response.send(directorArray)
})

//API 7 Returns a list of all movie names directed by a specific director//
app.get('/directors/:directorId/movies/', async (request, response) => {
const { directorId } = request.params;
const getMoviesByDirectorQuery = `
  SELECT 
    movie_name AS movieName
  FROM 
    movie
  WHERE 
    director_id = ${directorId};
`;
const moviesArray = await db.all(getMoviesByDirectorQuery);
response.send(moviesArray);
})

module.exports = app
