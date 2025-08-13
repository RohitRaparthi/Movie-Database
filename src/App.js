import React, {useState, useEffect} from 'react'
import {Switch, Route, Link, useHistory, useParams} from 'react-router-dom'
import './App.css'

const API_KEY = '2e39d762934b86c06ce098a6413661bd'
const BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w300'

const Navbar = ({searchQuery, setSearchQuery, handleSearch}) => (
  <nav className="navbar">
    <h1 className="heading">movieDB</h1>
    <div className="nav-links">
      <Link className="topratedlink" to="/">
        Popular Page
      </Link>
      <Link className="topratedlink" to="/top-rated">
        Top Rated
      </Link>
      <Link className="topratedlink" to="/upcoming">
        Upcoming
      </Link>
    </div>
    <div className="search-bar">
      <input
        type="text"
        value={searchQuery}
        placeholder="Search movies..."
        onChange={e => setSearchQuery(e.target.value)}
      />
      <button type="button" onClick={handleSearch}>
        Search
      </button>
    </div>
  </nav>
)

const MovieCard = ({movie, onDetailsClick}) => (
  <div className="eachmovie">
    <img src={IMAGE_BASE + movie.poster_path} alt={movie.title} />
    <h3>{movie.title}</h3>
    <p>Rating: {movie.vote_average}</p>
    <button
      type="button"
      className="viewdetailsbtn"
      onClick={() => onDetailsClick(movie.id)}
    >
      View Details
    </button>
  </div>
)

const MovieGrid = ({url}) => {
  const [movies, setMovies] = useState([])
  const history = useHistory()

  useEffect(() => {
    const cancelled = false
    if (!url) return
    ;(async () => {
      try {
        const res = await fetch(url)
        if (!res || typeof res.json !== 'function') {
          if (!cancelled) setMovies([])
          return
        }
        const data = await res.json()
        if (!cancelled) setMovies(data.results || [])
      } catch {
        if (!cancelled) setMovies([])
      }
    })()
  }, [url])

  const handleDetailsClick = id => {
    history.push(`/movie/${id}`)
  }

  return (
    <div className="popularmoviespage">
      {movies.map(movie => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onDetailsClick={handleDetailsClick}
        />
      ))}
    </div>
  )
}

const MovieDetails = () => {
  const {id} = useParams()
  const [movie, setMovie] = useState(null)
  const [cast, setCast] = useState([])

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        const res = await fetch(
          `${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`,
        )
        const data = await res.json()
        if (!cancelled) setMovie(data)
      } catch {
        if (!cancelled) setMovie(null)
      }
    })()
    ;(async () => {
      try {
        const res = await fetch(
          `${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`,
        )
        const data = await res.json()
        if (!cancelled) setCast(data.cast || [])
      } catch {
        if (!cancelled) setCast([])
      }
    })()

    return () => {
      cancelled = true
    }
  }, [id])

  const imageurl = 'https://image.tmdb.org/t/p/w154'

  return (
    <div className="movie-details">
      {movie && (
        <div className="eachmoviedetail">
          <div>
            <h2>{movie.title}</h2>
            <img src={IMAGE_BASE + movie.poster_path} alt={movie.title} />
          </div>
          <div className="content">
            <p>
              <strong>Rating:</strong> {movie.vote_average}
            </p>
            <p>
              <strong>Duration:</strong> {movie.runtime} min
            </p>
            <p>
              <strong>Genre:</strong>{' '}
              {movie.genres?.map(g => g.name).join(', ')}
            </p>
            <p>
              <strong>Release Date:</strong> {movie.release_date}
            </p>
            <p>
              <strong>Overview:</strong> {movie.overview}
            </p>
          </div>
        </div>
      )}
      <h3>Cast</h3>
      <div className="cast-grid">
        {cast.map(member => (
          <div
            key={member.cast_id || `${member.id}-${member.cast_id}`}
            className="cast-card"
          >
            {member.profile_path && (
              <img src={imageurl + member.profile_path} alt={member.name} />
            )}
            <p>{member.original_name}</p>
            <p>as {member.character}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

const App = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchURL, setSearchURL] = useState('')
  const history = useHistory()

  const handleSearch = () => {
    const q = searchQuery.trim()
    if (q !== '') {
      setSearchURL(
        `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(
          q,
        )}&page=1`,
      )
      history.push('/search')
    }
  }

  return (
    <div className="homepage">
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
      />
      <Switch>
        <Route exact path="/">
          <h2 className="subheading">Popular</h2>
          <MovieGrid
            url={`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`}
          />
        </Route>

        <Route path="/top-rated">
          <h2 className="subheading">Top Rated</h2>
          <MovieGrid
            url={`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=en-US&page=1`}
          />
        </Route>

        <Route path="/upcoming">
          <h2 className="subheading">Upcoming</h2>
          <MovieGrid
            url={`${BASE_URL}/movie/upcoming?api_key=${API_KEY}&language=en-US&page=1`}
          />
        </Route>

        <Route path="/search">
          <h2 className="subheading">Searched Movies</h2>
          <MovieGrid url={searchURL} />
        </Route>

        <Route path="/movie/:id">
          <MovieDetails />
        </Route>
      </Switch>
    </div>
  )
}

export default App
