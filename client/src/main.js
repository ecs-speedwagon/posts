const postContainer = document.querySelector("#postsContainer");
const searchInput = document.querySelector("#searchInput");
const BASE_URL = "http://localhost:3000";
let posts = [];
let filteredPosts = [];

let comments = [];

//search post
function searchPosts(searchPost) {
  if (!searchPost.trim()) {
    filteredPosts = [...posts];
  } else {
    filteredPosts = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(searchPost.toLowerCase()) ||
        post.content.toLowerCase().includes(searchPost.toLowerCase())
    );
  }
  renderPosts();
}

//render comm
function renderCommentsForPost(postId) {
  const postComments = comments.filter((comment) => comment.postId === postId);
  return postComments
    .map(
      (comment) => `
  <li>
  <div>${comment.text}</div>
  <button data-id="${comment.id} "data-action='deleteComment'>Delete</button>
  <button  data-id="${comment.id}" data-action='editComment'>Redact</button>
  </li>`
    )
    .join("");
}
//render post
function renderPosts() {
  postContainer.innerHTML = "";
  let postsToRender = 0;
  if (filteredPosts.length > 0) {
    postsToRender = filteredPosts;
  } else {
    postsToRender = posts;
  }
  postsToRender.forEach((post) => {
    const div = document.createElement("div");
    div.innerHTML = `
    <div class="post">
    <h2>${post.title}</h2>
    <p>Views: ${post.views}</p>
    <p>${post.content}</p>
    <button class="editPostButton" data-action='edit' data-id="${
      post.id
    }">Redact</button>
    <button class="deletePostButton" data-action='delete' data-id="${
      post.id
    }">Delete</button>
    
    <div class="commentsContainer" data-id="${post.id}">
      <h3>Коментарі:</h3>
      <ul id="comments-${post.id}">
        ${renderCommentsForPost(post.id)}
      </ul>
      <form class="createCommentForm" data-post-id="${post.id}">
        <input
          type="text"
          class="commentInput"
          placeholder="comment content"
          required
        />
        <button type="submit">Add comment</button>
      </form>
    </div>
  </div> 
`;
    postContainer.append(div);
  });
}
//cont click
postContainer.addEventListener("click", (e) => {
  const button = e.target;
  if (button.nodeName !== "BUTTON") {
    return;
  }
  if (button.dataset.action === "edit") {
    const id = button.dataset.id;
    updatePost(id);
  } else if (button.dataset.action === "delete") {
    const id = button.dataset.id;
    deletePost(id);
  } else if (button.dataset.action === "deleteComment") {
    const id = button.dataset.id;
    deleteComm(id);
  } else if (button.dataset.action === "editComment") {
    const id = button.dataset.id;
    updateComment(id);
  }
});
//comm click
postContainer.addEventListener("submit", (e) => {
  const button = e.target;
  if (button.classList.contains("createCommentForm")) {
    e.preventDefault();
    const postId = button.dataset.postId;
    const commentInput = button.querySelector(".commentInput");
    const commentText = commentInput.value;

    if (commentText.trim()) {
      createComment(postId, commentText);
      commentInput.value = "";
    }
  }
});
//get post
async function getPosts() {
  try {
    const respons = await fetch(`${BASE_URL}/posts`);
    posts = await respons.json();
    filteredPosts = [...posts];

    renderPosts();
  } catch (error) {
    console.error("u`ve got a error in getting students", error.message);
  }
}
//get comm
async function getComments() {
  try {
    const response = await fetch(`${BASE_URL}/comments`);
    comments = await response.json();
  } catch (error) {
    console.error("error in getting comments", error.message);
  }
}

// finder
searchInput.addEventListener("input", (e) => {
  const searchTerm = e.target.value;
  searchPosts(searchTerm);
});

// create post
const createBtn = document.querySelector("#create");
createBtn.addEventListener("click", (e) => {
  e.preventDefault();
  const inputTitle = document.querySelector("#titleInput").value;
  const contentArea = document.querySelector("#contentInput").value;
  createPost(inputTitle, contentArea);
});
async function createPost(title, content) {
  try {
    const views = Math.floor(Math.random() * 1000);
    const respons = await fetch(`${BASE_URL}/posts`, {
      method: "POST",
      body: JSON.stringify({ title, content, views }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const createdPost = await respons.json();
    posts.push(createdPost);
    filteredPosts = [...posts];
    renderPosts();
  } catch (error) {
    console.error("error in create", error.message);
  }
}

// update post

async function updatePost(id) {
  try {
    const title = prompt("update title");
    if (!title) {
      return alert("paste title");
    }
    const content = prompt("update content");
    if (!content) {
      return alert("paste content");
    }
    const response = await fetch(`${BASE_URL}/posts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ title, content }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const updatedPost = await response.json();
    posts = posts.map((post) => {
      if (post.id === updatedPost.id) {
        return updatedPost;
      }
      return post;
    });
    filteredPosts = [...posts];
    renderPosts();
  } catch (error) {
    console.error("error in update", error.message);
  }
}

// delete post
async function deletePost(id) {
  try {
    const response = await fetch(`${BASE_URL}/posts/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error(`${id} not found`);
    }

    const deletedComments = comments.filter((comm) => comm.postId == id);

    for (const comment of deletedComments) {
      await fetch(`${BASE_URL}/comments/${comment.id}`,
       { method: "DELETE" });
    }

    posts = posts.filter((post) => post.id != id);
    comments = comments.filter((comm) => comm.postId != id);

    filteredPosts = [...posts];
    renderPosts();
  } catch (error) {
    console.error("error in delete", error.message);
  }
}

//create comm

async function createComment(postId, commentText) {
  try {
    const response = await fetch(`${BASE_URL}/comments`, {
      method: "POST",
      body: JSON.stringify({
        text: commentText,
        postId: postId,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const createdComment = await response.json();
    comments.push(createdComment);

    const commentsList = document.querySelector(`#comments-${postId}`);
    if (commentsList) {
      commentsList.innerHTML = renderCommentsForPost(postId);
    }
  } catch (error) {
    console.error("error in create comment", error.message);
  }
}

// update comm

async function updateComment(id) {
  try {
    const text = prompt("update Comment");
    if (!text) {
      return alert("paste new coment");
    }
    const response = await fetch(`${BASE_URL}/comments/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ text }),
      headers: {
        "Content-Type": "application/json",
      },
    });
    const updatedComment = await response.json();
    comments = comments.map((comment) => {
      if (comment.id === updatedComment.id) {
        return updatedComment;
      }
      return comment;
    });
    renderCommentsForPost();
  } catch (error) {
    console.error("error in update", error.message);
  }
}
//delete comm
async function deleteComm(id) {
  try {
    const respons = await fetch(`${BASE_URL}/comments/${id}`, {
      method: "DELETE",
    });
    if (respons.status === 404) {
      throw new Error(`${id} not found `);
    }
    const deletedComment = await respons.json();
    comments = comments.filter((coment) => coment.id !== deletedComment.id);
    renderCommentsForPost();
  } catch (error) {
    console.error("error in delete", error.message);
  }
}
//start
async function startApp() {
  await getComments();
  await getPosts();
}

startApp();
