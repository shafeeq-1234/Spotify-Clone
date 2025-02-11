console.log("Let's start javascript"); // prints "Let's start javascript"
let currentSong = new Audio();
let songUL;
let currfolder;

//function to convert secs to mins for timestamp
function secondsToTime(seconds) {
  let hours = Math.floor(seconds / (60 * 60));
  let minutes = Math.floor((seconds - hours * 60 * 60) / 60);
  let secs = Math.floor(seconds % 60);

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  } else {
    return `${minutes.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }
}

async function getSongs(folder) {
  currfolder = folder;
  let a = await fetch(`http://127.0.0.1:3000/${folder}/`);

  let response = await a.text();
  console.log(response);
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split(`/${folder}/`)[1]);
    }
  }

   // console.log(songs)
   songUL = document.querySelector(".songList").getElementsByTagName("ul")[0];
   songUL.innerHTML = "";
   for (const song of songs) {
     songUL.innerHTML =
       songUL.innerHTML +
       `<li>
           <img class="invert" src="svg/music.svg" alt="music">
                 <div class="info">
                   <div>${song.replaceAll("%20", " ")}</div>
                   <div>Arjith Singh</div>
                 </div>
                 <div class="playnow">
                   <span>Playnow</span>
                   <img class="invert" src="svg/play.svg" alt="playnow">
                 </div>   
         </li>`;
     // Attach an event listener to each song
     Array.from(
       document.querySelector(".songList").getElementsByTagName("li")
     ).forEach((e) => {
       e.addEventListener("click", (element) => {
         console.log(e.querySelector(".info").firstElementChild.innerHTML);
         //play the song
         playMusic(e.querySelector(".info").firstElementChild.innerHTML.trim());
       });
     });     
   }
   return songs;
}

const playMusic = (track, pause = false) => {
  // let audio = new Audio("/songs/" + track)
  currentSong.src = `/${currfolder}/` + track;
  if (!pause) {
    currentSong.play();
    play.src = "svg/pause.svg";
  }
  document.querySelector(".songInfo").innerHTML = decodeURI(track);
  document.querySelector(".songTime").innerHTML = "00:00 / 00:00";
};

async function displayAlbums() {
  console.log("displaying albums")
  let a = await fetch(`/songs/`)
  let response = await a.text();
  let div = document.createElement("div")
  div.innerHTML = response;
  let anchors = div.getElementsByTagName("a")
  let cardContainer = document.querySelector(".cardContainer")
  let array = Array.from(anchors)
  for (let index = 0; index < array.length; index++) {
      const e = array[index]; 
      if (e.href.includes("/songs") && !e.href.includes(".htaccess")) {
          let folder = e.href.split("/").slice(-2)[0]
          // Get the metadata of the folder
          let a = await fetch(`/songs/${folder}/info.json`)
          let response = await a.json(); 
          cardContainer.innerHTML = cardContainer.innerHTML + ` <div data-folder="${folder}" class="card">
          <div class="play">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                      stroke-linejoin="round" />
              </svg>
          </div>

          <img src="/songs/${folder}/cover.jpg" alt="">
          <h2>${response.title}</h2>
          <p>${response.description}</p>
      </div>`
      }
  }

    // Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => { 
      e.addEventListener("click", async item => {
          console.log("Fetching Songs")
          songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)  
          playMusic(songs[0])
  
      })
  })
  
}

async function main() {
  //getting list of all the songs
  await getSongs("songs/Pushpa-2");
  playMusic(songs[0], true);

  /*
    //play the first song
    var audio = new Audio(songs[0]);
    audio.play();

    audio.addEventListener("loaddata", ()=>{
        let duration = audioElement.duration;
        console.log(audio.duration, audio.currentSrc, audio.currentTime)
        //duration variable now holds durations of audio in seconds
    })
*/
  /*

//Autoplay
var promise = document.querySelector('video').play();
if (promise !== undefined) {
  promise.then(_ => {
    // Autoplay started!
  }).catch(error => {
    // Autoplay was prevented.
    // Show a "Play" button so that user can start playback.
  }); 
} 
  
*/

  //  Attach an event listener to play next & previous songs
  play.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      play.src = "svg/pause.svg";
    } else {
      currentSong.pause();
      play.src = "svg/play.svg";
    }
  });

  // Time Stamp Event
  currentSong.addEventListener("timeupdate", () => {
    //update the time stamp
    console.log(currentSong.currentTime, currentSong.duration);
    document.querySelector(".songTime").innerHTML = `${secondsToTime(
      currentSong.currentTime
    )} / ${secondsToTime(currentSong.duration)}`;

    //SEEKBAR UPDATE
    document.querySelector(".circle").style.left =
      (currentSong.currentTime / currentSong.duration) * 100 + "%";
  });

  // BY CLICK ON SEEKBAR FETCH SONG
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = (currentSong.duration * percent) / 100;
  });

  //menu by clicking
  document.querySelector(".menu").addEventListener("click", (e) => {
    document.querySelector(".left").style.left = 0;
    document.querySelector(".left").style.padding = 0;
  });

  // Add an event listener for close button
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-1000%";
  });

  //event listener to prev and next buttons
  prev.addEventListener("click", () => {
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    console.log(songs, index);
    if (index - 1 >= 0) {
      playMusic(songs[index - 1]);
    }
    if (index - 1 < 0) {
      alert("This is the first Song in queue");
    }
  });

  next.addEventListener("click", () => {
    let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
    console.log(songs, index);
    if (index + 1 <= songs.length - 1) {
      playMusic(songs[index + 1]);
    }
    if (index + 1 > songs.length - 1) {
      alert("No more Songs in the Queue");
    }
  });

  //add event listener to volume range
  document
    .querySelector(".range")
    .getElementsByTagName("input")[0]
    .addEventListener("change", (e) => {
      console.log("setting volume to: ", e.target.value);

      currentSong.volume = parseInt(e.target.value) / 100;
      if (currentSong.volume <= 0) {
        document.querySelector(".volume>img").src = document
          .querySelector(".volume>img")
          .src.replace("volume.svg","mute.svg");
      }
      else{
        document.querySelector(".volume>img").src = document
          .querySelector(".volume>img")
          .src.replace("mute.svg","volume.svg");
      }
    });

  // Add event listener to mute the track
  document.querySelector(".volume>img").addEventListener("click", (e) => {
    if (e.target.src.includes("volume.svg")) {
      e.target.src = e.target.src.replace("volume.svg", "mute.svg");
      currentSong.volume = 0;
      document
        .querySelector(".range")
        .getElementsByTagName("input")[0].value = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "volume.svg");
      currentSong.volume = 0.1;
      document
        .querySelector(".range")
        .getElementsByTagName("input")[0].value = 10;
    }
  });



}
main();
displayAlbums();