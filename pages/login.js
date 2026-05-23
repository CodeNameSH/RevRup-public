import style from '/components/page.module.css';
import setCookie from '/lib/cookie';

export default function login(){

    const authenticate = async (event) => {

        // Stop the form from submitting and refreshing the page.
        event.preventDefault()
    
        // Get data from the form.
        const data = {
          email: event.target.email.value,
          token: event.target.token ? event.target.token.value : "",
        }
    
        // Send the data to the server in JSON format.
        const JSONdata = JSON.stringify(data)
        // API endpoint where we send form data.
        const endpoint = '/api/authenticate'
    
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
        const result = await response.json();
        if(result){
          if(result.type === 'email' && result.status === 200){
            setCookie('email', result.data, 7);
            document.getElementById('tokenDiv').className = "showToken";
          }
          else if (result.type === 'token' && result.status === 200) {
            setCookie('token', result.data, 7);
            window.location.href = "edit";
          }
          else{
            alert(result.data);
          }
        }
      }

    return(
        <form onSubmit={authenticate} className={style.form}>
            <p className={style.title}>Login</p>
            <br />
            <label htmlFor="email" className={style.emailLabel}>Email</label> 
            <input type="email" id="email" className={style.email} required />
            <br />
            <div className={style.tokenDiv} name="tokenDiv" id="tokenDiv">
                <br />
                <label htmlFor="token" className={style.emailLabel}>Token</label>
                <input type="text" className={style.email} name="token" id="token" />
                <br />
            </div>
            <br/>
            <br/>
            <input className={style.button} type="submit"/>
            
        </form>
    )
}