
  const profileBtn = document.getElementById("profile");
  const modal = document.getElementById("profileModal");
  const closeModal = document.getElementById("closeModal");
  const profileInfo = document.getElementById("profileInfo");

  profileBtn.onclick = async function () {
    const user = auth.currentUser;

    if (user) {
      let displayName = user.displayName || '';
      let photoURL = user.photoURL || 'pr.jpg';

      // Try to fetch from Firestore
      try {
        const docRef = doc(db, "patient-details", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          displayName = data.displayName || displayName;
          // If you store photoURL in patient-details, you can also update it here
          // photoURL = data.photoURL || photoURL;
        }
      } catch (err) {
        console.error("Error fetching Firestore data:", err);
      }

      profileInfo.innerHTML = `
                <img src="${photoURL}" alt="Patient photo" style="max-width:100px; border-radius:50%;">
                <h3>${displayName || 'No name set'}</h3>
                <p>${user.email}</p>
                <button onclick="editProfile()">Edit Profile</button>
                <button onclick="logout()">Logout</button>
            `;
    } else {
      profileInfo.innerHTML = `
                <p>You are not logged in.</p>
                <button onclick="window.location.href='register.html'">Register</button>
            `;
    }

    modal.style.display = "block";
  };

  closeModal.onclick = function () {
    modal.style.display = "none";
  };

  window.onclick = function (event) {
    if (event.target == modal) {
      modal.style.display = "none";
    }
  };

  window.editProfile = function () {
    alert("Redirect to edit profile page");
    // window.location.href = "editProfile.html";
  };

  window.logout = function () {
    signOut(auth).then(() => {
      modal.style.display = "none";
      alert("Logged out successfully");
    }).catch((error) => {
      alert(`Error: ${error.message}`);
    });
  };

