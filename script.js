let contacts = [];
let editMode = false;
let editId = null;
let currentSearchTerm = "";

// Load from localStorage
function loadFromStorage() {
  const stored = localStorage.getItem("Adejola_contact_book");
  if (stored) {
    try {
      contacts = JSON.parse(stored);
    } catch (e) {
      contacts = [];
    }
  } else {
    contacts = [
      {
        id: Date.now() + 1,
        firstName: "Mr Aliko",
        lastName: "Dangote",
        phone: "+1 305 555 1234",
        email: "dangote@gmail.com",
        address: "12, Chief Nonso Street, Mina",
      },
      {
        id: Date.now() + 2,
        firstName: "James",
        lastName: "Oduya",
        phone: "+234 712 345678",
        email: "joduya@gmail.com",
        address: "12, ikorodu road, Lagos",
      },
      {
        id: Date.now() + 3,
        firstName: "Sophia",
        lastName: "Oladipo",
        phone: "+234 812345676",
        email: "sophiaola@gmail.com",
        address: "Lagos State University",
      },
    ];
  }
  renderContactList();
  updateContactCount();
}

function saveToStorage() {
  localStorage.setItem("Adejola_contact_book", JSON.stringify(contacts));
}

// generate ID
function generateId() {
  return Date.now() + Math.floor(Math.random() * 10000);
}

// Add or update contact
function saveContact(event) {
  event.preventDefault();

  // get form values
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  // validate
  if (!firstName || !lastName || !phone || !email) {
    alert(
      "Please fill First name, Last name, Phone number and Email (required fields).",
    );
    return;
  }

  const emailPattern = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
  if (!emailPattern.test(email)) {
    alert("Please provide a valid email address (e.g., name@domain.com).");
    return;
  }

  if (phone.length < 5) {
    alert("Phone number seems too short, please enter a valid number.");
    return;
  }

  if (editMode && editId !== null) {
    // update existing contact
    const index = contacts.findIndex((c) => c.id === editId);
    if (index !== -1) {
      contacts[index] = {
        id: editId,
        firstName: firstName,
        lastName: lastName,
        phone: phone,
        email: email,
        address: address || "",
      };
    }
    editMode = false;
    editId = null;
    document.getElementById("form-title").innerHTML = "Add new contact";
    document.getElementById("saveBtn").innerHTML = "Save contact";
  } else {
    // create new contact
    const newContact = {
      id: generateId(),
      firstName: firstName,
      lastName: lastName,
      phone: phone,
      email: email,
      address: address || "",
    };
    contacts.push(newContact);
  }

  document.getElementById("contactForm").reset();
  saveToStorage();
  renderContactList();
  updateContactCount();
  cancelEdit();
}

function cancelEdit() {
  editMode = false;
  editId = null;
  document.getElementById("contactForm").reset();
  document.getElementById("form-title").innerHTML = "Add new contact";
  document.getElementById("saveBtn").innerHTML = "Save contact";
}

function editContact(id) {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  editMode = true;
  editId = id;
  document.getElementById("firstName").value = contact.firstName;
  document.getElementById("lastName").value = contact.lastName;
  document.getElementById("phone").value = contact.phone;
  document.getElementById("email").value = contact.email;
  document.getElementById("address").value = contact.address || "";

  document.getElementById("form-title").innerHTML = "Edit contact";
  document.getElementById("saveBtn").innerHTML = "Update contact";
  // smooth scroll to form
  document
    .querySelector(".form-section")
    .scrollIntoView({ behavior: "smooth" });
}

function deleteContact(id) {
  if (
    confirm(
      "Are you sure you want to delete this contact? This action cannot be undone.",
    )
  ) {
    contacts = contacts.filter((c) => c.id !== id);
    saveToStorage();
    renderContactList();
    updateContactCount();
    // if we were editing the deleted contact, cancel edit mode
    if (editMode && editId === id) {
      cancelEdit();
    }
  }
}

function renderContactList() {
  const container = document.getElementById("contactsContainer");
  const searchTerm = currentSearchTerm.toLowerCase().trim();
  let filteredContacts = contacts;

  if (searchTerm !== "") {
    filteredContacts = contacts.filter((contact) => {
      return (
        contact.firstName.toLowerCase().includes(searchTerm) ||
        contact.lastName.toLowerCase().includes(searchTerm) ||
        contact.phone.toLowerCase().includes(searchTerm) ||
        contact.email.toLowerCase().includes(searchTerm) ||
        (contact.address && contact.address.toLowerCase().includes(searchTerm))
      );
    });
  }

  if (filteredContacts.length === 0) {
    if (contacts.length === 0) {
      container.innerHTML = `<div class="empty-message">No contacts yet. Fill the form on the left to start your address book!</div>`;
    } else {
      container.innerHTML = `<div class="empty-message">No matching contacts for "${escapeHtml(searchTerm)}". Try another keyword or clear search.</div>`;
    }
    updateContactCount(filteredContacts.length);
    return;
  }

  let cardsHtml = "";
  filteredContacts.forEach((contact) => {
    const fullName = `${escapeHtml(contact.firstName)} ${escapeHtml(contact.lastName)}`;
    const phoneHtml = `<span>${escapeHtml(contact.phone)}</span>`;
    const emailHtml = `<span>${escapeHtml(contact.email)}</span>`;
    const addressHtml = contact.address
      ? `<div class="contact-address">${escapeHtml(contact.address)}</div>`
      : `<div class="contact-address"><em>no address provided</em></div>`;

    cardsHtml += `
            <div class="contact-card" data-id="${contact.id}">
                <div class="contact-info">
                    <div class="contact-name">
                        <span class="first-last">${fullName}</span>
                    </div>
                    <div class="contact-details">
                        ${phoneHtml}
                        ${emailHtml}
                    </div>
                    ${addressHtml}
                </div>
                <div class="card-actions">
                    <button class="edit-btn" data-id="${contact.id}" data-action="edit">Edit</button>
                    <button class="delete-btn" data-id="${contact.id}" data-action="delete">Delete</button>
                </div>
            </div>
        `;
  });

  container.innerHTML = cardsHtml;
  updateContactCount(filteredContacts.length);

  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.getAttribute("data-id"));
      editContact(id);
    });
  });
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.getAttribute("data-id"));
      deleteContact(id);
    });
  });
}

function updateContactCount(optionalLength) {
  const countSpan = document.getElementById("contactCount");
  let shownCount =
    optionalLength !== undefined ? optionalLength : contacts.length;
  let totalCount = contacts.length;
  if (currentSearchTerm !== "") {
    countSpan.innerText = `${shownCount} / ${totalCount} contacts`;
  } else {
    countSpan.innerText = `${shownCount} contact${shownCount !== 1 ? "s" : ""}`;
  }
}

function setupSearch() {
  const searchInput = document.getElementById("searchInput");
  searchInput.addEventListener("input", (e) => {
    currentSearchTerm = e.target.value;
    renderContactList();
  });
  document.getElementById("clearSearchBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    currentSearchTerm = "";
    renderContactList();
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/[&<>]/g, function (m) {
      if (m === "&") return "&amp;";
      if (m === "<") return "&lt;";
      if (m === ">") return "&gt;";
      return m;
    })
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function (c) {
      return c;
    });
}

// Event listeners initialization
function init() {
  loadFromStorage();
  const form = document.getElementById("contactForm");
  form.addEventListener("submit", saveContact);
  document
    .getElementById("cancelEditBtn")
    .addEventListener("click", cancelEdit);
  setupSearch();
}

// Start the app when page loads
init();
