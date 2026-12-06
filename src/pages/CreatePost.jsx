// Inside CreatePost.jsx handleSubmit:
const pass = sessionStorage.getItem("au_admin_pass");
if (!pass) return alert("Only Administrator can publish posts!");

const res = await fetch(`${API_BASE_URL}/posts`, {
    method: "POST",
    headers: { "x-admin-password": pass },
    body: formData,
});