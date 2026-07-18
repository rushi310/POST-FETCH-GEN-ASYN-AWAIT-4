const postForm = document.getElementById("postForm");
const userIdControl = document.getElementById("userId");
const spinner = document.getElementById("spinner");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const postContainer = document.getElementById("postContainer");
const bodyControl = document.getElementById("body");
const titleControl = document.getElementById("title");

const CONFIG = {
    BASE_URL: "https://jsonplaceholder.typicode.com",
    POSTS_PATH: "/posts",
    LIST_LIMIT: 10,
};
const POST_URL = `${CONFIG.BASE_URL}${CONFIG.POSTS_PATH}`;

function snackbar(title,icon){
    Swal.fire({ title, icon, timer: 3000});
}

function setLoading(isLoading){
    spinner.classList.toggle("d-none", !isLoading);
}

async function apiRequest(url, options = {}, errorMsg ="Something went wrong"){
    setLoading(true);
    try{
        const res =await fetch(url,options);
        const text = await res.text();
        const data = text ? JSON.parse(text) : null;
        if(!res.ok){
            const message = (data && data.message) || `${errorMsg}(status ${res.status})`;
            throw new Error(message);
        }
        return data;
    }catch(error){
        console.error(`apiRequest failed [${url}]:`, error);
        snackbar(error.message || errorMsg, "error");
        throw error;
    }finally{
        setLoading(false);
    }
}

function createSingleBlogCard(blog){
    return `
        <div class="col-md-4 mt-4" id="${blog.id}">
            <div class="card h-100">
                <div class="card-header"><h3>${blog.title}</h3></div>
                <div class="card-body"><p>${blog.body}</p></div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>
    `
}

function createPostCard(arr){
    const limited = arr.slice(0, CONFIG.LIST_LIMIT);
    const html = limited.slice().reverse().map(createSingleBlogCard).join("");
    postContainer.innerHTML = html;
}


async function fetchPosts() {
    try{
        const data = await apiRequest(POST_URL, {}, "Error Fetching blogs");
        createPostCard(data);
    }catch{

    }
}

function resetFormToAddMode(){
    postForm.reset();
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    delete updateBtn.dataset.id;
}

async function onPostSubmit(event) {
    event.preventDefault();
    const title = titleControl.value.trim();
    const body = bodyControl.value.trim();
    if(!title || !body){
        snackbar("Title and body are required", "warning");
        return;
    }
    const postObj = {title, body, userId: Number(userIdControl.value)};
    try{
        const newBlog = await apiRequest(POST_URL, {
            method: "POST",
            headers:{"Content-Type": "application/json"},
            body: JSON.stringify(postObj),
        },"Error creating blog");
        postContainer.insertAdjacentHTML("afterbegin",createSingleBlogCard(newBlog));
        postForm.reset();
        snackbar("Blog created successfully", "success");
    }catch{}
}

async function onEdit(element) {
    const blogId = element.closest(".col-md-4").id;
    try{
        const blog = await apiRequest(`${POST_URL}/${blogId}`,{},"Error fetching blog");
        titleControl.value = blog.title;
        bodyControl.value = blog.body;
        updateBtn.dataset.id = blog.id;
        addBtn.classList.add("d-none")
        updateBtn.classList.remove("d-none")
        postForm.scrollIntoView({ behavior:"smooth"});
    }catch{}
}

async function onPostUpdate(event) {
    if(event) event.preventDefault();
    const blogId = updateBtn.dataset.id;
    if(!blogId){
        snackbar("No blog selected to update", "warning");
        return;
    }
    const title = titleControl.value.trim();
    const body = bodyControl.value.trim();
    if(!title || !body){
        snackbar("Title and body are required", "warning");
        return;
    }
    const updatedObj = {title,body,userId: Number(userIdControl.value)
};
    try {
        const updatedBlog = await apiRequest(`${POST_URL}/${blogId}`,{
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body:JSON.stringify(updatedObj),
        }, "Error updating blog");
        const blogCard = document.getElementById(blogId);
        if(blogCard){
            blogCard.querySelector(".card-header h3").textContent = updatedBlog.title;
            blogCard.querySelector(".card-body p").textContent = updatedBlog.body;
            // postContainer.prepend(blogCard);
            blogCard.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            })

        }
        snackbar("Blog updated successfully", "success");
        resetFormToAddMode();
    } catch {}
}

async function onRemove(element) {
    const blogCard = element.closest(".col-md-4");
    const blogId = blogCard.id;
    try{
        await apiRequest(`${POST_URL}/${blogId}`,{method:"DELETE"}, "Error deleting blog");
        blogCard.remove();
        snackbar("Blog deleted successfully", "success");
    }catch{}
}
fetchPosts();
postForm.addEventListener("submit", onPostSubmit);
updateBtn.addEventListener("click", onPostUpdate)