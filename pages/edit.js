import createMarkup from '/components/test.js';
import style from '/components/page.module.css';
import React from 'react';

export default function edit({posts}){

  // Handles the submit event on form submit.
  const handleSubmit = async (event) => {
    // console.log(event.target.selectedPhoto.files.length );
    // console.log(event.target.selectedPhoto.files[0].name);
    // return;
    // Stop the form from submitting and refreshing the page.
    event.preventDefault()
    // Get data from the form.
    const data = {
      mainText: event.target.mainText.value,
      photo: event.target.selectedPhoto.files.length === 1 ? event.target.selectedPhoto.files[0].name : '',
      id: event.target.title.value,
      title: event.target.newTitle.value
    }

    // Send the data to the server in JSON format.
    const JSONdata = JSON.stringify(data)
    // API endpoint where we send form data.
    const endpoint = '/api/save'

    // Form the request for sending data to the server.
    const options = {
      // The method is POST because we are sending data.
      method: 'POST',
      // Tell the server we're sending JSON.
      headers: {
        'Content-Type': 'application/json',
      },
      // Body of the request is the JSON data we created above.
      body: JSONdata,
    }

    // Send the form data to our forms API on Vercel and get a response.
    const response = await fetch(endpoint, options)

    // Get the response data from server as JSON.
    // If server returns the name submitted, that means the form works.
    //const result = response.ok;

    if(response.ok === true) {
      alert("Save was successful.");
      window.location.href = "edit";
    }
  } 

  return (
    <div>
    {posts !== null ? 
    <form onSubmit={handleSubmit}>
      <label htmlFor="title">Current Title</label>
      {<div>
        <select id="title" name="title" className={style.select} onChange={e => setCurrent(e, posts)} >
          <option value="0">New Article</option>
        { posts.map((post) => 
          <option value={post.Id} key={post.Id}> {post.Title}</option>)
        }
      </select>
      </div>
      }
      <br/>
      <label htmlFor="newTitle">New Title</label>
      <br/>
      <input className={style.select} type="text" id="newTitle" />
      <br/>
      <br/>
      <label htmlFor="mainText">Main Text</label>
      <br/>
      <textarea id="mainText" required className={style.textArea}></textarea>
      <br/>
      <br/>
      <label htmlFor="photo">Main Image</label>
      <img src="" width="450" height="225" id="photo"></img>
      <input id="selectedPhoto" type="file" accept="image/jpeg, image/png" />
      <br/>
      <br/>
      <button type="submit">Save</button>
    </form>
     :
    <div>You do not have access to this page. Login to gain access.</div> 
    }
    </div>
  )
}

function setCurrent(event, posts){
  if(event.target.value === '0') {
    document.getElementById("mainText").innerHTML = '';
    document.getElementById("photo").src = '';
    document.getElementById("newTitle").value = '';
    return;
  }

  var id = Number.parseInt(event.target.value);
  var post = posts.filter((post) => post.Id === id)[0];
  var saneText = createMarkup(post.MainText).__html;
  var photoUrl = post.PhotoUrl;
  var title = post.Title;
  document.getElementById("mainText").innerHTML = saneText;
  document.getElementById("photo").src = photoUrl;
  document.getElementById("newTitle").value = title;
}



export async function getServerSideProps(context) {
  var cookieString = context.req.headers.cookie;
  var posts = null;

  if(cookieString == null || cookieString.length === 0) {
    return {
      redirect: {
        permanent: false,
        destination: "/login"
      }
    }
  }

  var semiSplit = cookieString.split(';');
  var cookie = semiSplit[0].split('=')[1];
  let token = semiSplit[1].split('=')[1];

  let hasAccess = await checkAccess(cookie, token);

  if(!hasAccess) {
    window.location.href = "login"
    return {props: {posts}};
  }

  const res = await fetch(
    'https://pastorscorner.a2hosted.com/app/api/edit.php'
  );

  const json = await res.json();
  posts = Array.isArray(json.data) ? json.data : [];

  posts.map(post => post.PhotoUrl = post.PhotoUrl.startsWith("http") ? 
    post.PhotoUrl : "https://pastorscorner.a2hosted.com/app/images/" + post.PhotoUrl);

  // By returning { props: { posts } }, the Blog component
  // will receive `posts` as a prop at build time
  return {

  props: {
    posts
  },

  } 
}

export async function checkAccess(cookie, token){

    const data = {
      emailCookie: cookie,
      tokenCookie: token
    }

    // Send the data to the server in JSON format.
    const JSONdata = JSON.stringify(data);
    // Form the request for sending data to the server.
    const options = {
      // The method is POST because we are sending data.
      method: 'POST',
      // Tell the server we're sending JSON.
      headers: {
        'Content-Type': 'application/json',
      },
      // Body of the request is the JSON data we created above.
      body: JSONdata
    }

    //const endpoint = 'http://localhost:3000/api/checkCookie';
    const endpoint = process.env.API_URL;

    // Send the form data to our forms API on Vercel and get a response.
    const response = await fetch(endpoint, options);
    let result = response.status;

    if(result === 200){
      return true;
    }

    return false;
}