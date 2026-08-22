document.addEventListener('DOMContentLoaded', function () {
  const loginForm = document.querySelector('#login-form');
  const errorMessage = document.querySelector('#error-message');

  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();

      errorMessage.style.display = 'none';
      errorMessage.textContent = '';

      const email = document.querySelector('#email').value;
      const password = document.querySelector('#password').value;

      fetch('http://127.0.0.1:5000/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      })
        .then(function (response) {
          if (response.ok) {
            return response.json();
          } else {
            throw new Error(response.statusText);
          }
        })
        .then(function (data) {
          document.cookie = 'token=' + data.access_token + '; path=/';
          window.location.href = 'index.html';
        })
        .catch(function (error) {
          console.error(error);
          errorMessage.textContent = 'Email or password incorrect.';
          errorMessage.style.display = 'block';
        });
    });
  }

  const placesList = document.querySelector('#places-list');

  if (placesList) {
    checkAuthentication();
  }
});

function getCookie(name) {
  const cookieString = document.cookie;
  const cookies = cookieString.split('; ');

  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i];
    const parts = cookie.split('=');
    if (parts[0] === name) {
      return parts[1];
    }
  }
  return null;
}

function checkAuthentication() {
  const token = getCookie('token');
  const loginLink = document.getElementById('login-link');

  if (token) {
    if (loginLink) loginLink.style.display = 'none';
    fetchPlaces(token);
  }
}

function fetchPlaces(token) {
  fetch('http://127.0.0.1:5000/api/v1/places/', {
    method: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    }
  })
    .then(function (response) {
      if (response.ok) {
        return response.json();
      } else {
        throw new Error('Failed to fetch places');
      }
    })
    .then(function (placesData) {
      displayPlaces(placesData);
      setupFilter(placesData);
    })
    .catch(function (error) {
      console.error(error);
    });
}

function displayPlaces(places) {
  const placesList = document.querySelector('#places-list');
  placesList.textContent = ''; 

  if (!places || places.length === 0) {
    const noPlacesMsg = document.createElement('p');
    noPlacesMsg.textContent = 'No places available.';
    placesList.appendChild(noPlacesMsg);
    return;
  }

  places.forEach(function (place) {
    const placeCard = document.createElement('div');
    placeCard.className = 'place-card';

    const title = document.createElement('h2');
    title.textContent = place.title || 'Unnamed Place';

    const price = document.createElement('p');
    price.textContent = 'Price per night: $' + place.price;

    const button = document.createElement('button');
    button.className = 'details-button';
    button.textContent = 'View Details';

    button.setAttribute('data-id', place.id);

    button.addEventListener('click', function () {
      window.location.href = 'place.html?id=' + place.id;
    });

    placeCard.appendChild(title);
    placeCard.appendChild(price);
    placeCard.appendChild(button);

    placesList.appendChild(placeCard);
  });
}

function setupFilter(allPlaces) {
  const priceFilter = document.getElementById('price-filter');

  if (priceFilter) {
    priceFilter.addEventListener('change', function (event) {
      const selectedPrice = event.target.value;

      if (selectedPrice === 'All') {
        displayPlaces(allPlaces);
      } else {
        const maxPrice = parseInt(selectedPrice, 10);

        const filteredPlaces = allPlaces.filter(function (place) {
          return place.price <= maxPrice;
        });

        displayPlaces(filteredPlaces);
      }
    });
  }
}