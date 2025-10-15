let employees = JSON.parse(localStorage.getItem('employees')) || [];
let sortOrder = { name:true, email:true, phone:true };

const empForm = document.getElementById('employeeForm');
const empCards = document.getElementById('empCards');
const searchInput = document.getElementById('search');
const totalCount = document.getElementById('totalCount');
const toast = document.getElementById('toast');
const toggleThemeBtn = document.getElementById('toggleTheme');
let darkMode = false;

// Show toast
function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(()=> toast.classList.remove('show'),2000);
}

// Render Cards
function renderCards(filter=''){
    empCards.innerHTML='';
    let count=0;
    const searchText = filter.toLowerCase();
    employees.forEach((emp,index)=>{
        if(!emp.name.toLowerCase().includes(searchText) &&
           !emp.email.toLowerCase().includes(searchText) &&
           !emp.phone.includes(searchText)) return;

        count++;
        const card=document.createElement('div');
        card.classList.add('employee-card');

        let avatarHTML='';
        if(emp.avatar){ 
            avatarHTML=`<img src="${emp.avatar}" class="avatar" data-name="${emp.name}">`; 
        } else { 
            const initials = emp.name.split(' ').map(n=>n[0]).join('').toUpperCase();
            avatarHTML=`<div class="avatar" style="background:#007bff;color:white;display:inline-flex;align-items:center;justify-content:center;" data-name="${emp.name}">${initials}</div>`;
        }

        function highlight(text){
            if(!searchText) return text;
            const regex = new RegExp(`(${searchText})`,'gi');
            return text.replace(regex,'<span class="highlight">$1</span>');
        }

        card.innerHTML=`
            <h3>${avatarHTML}${highlight(emp.name)} <span class="role-tag role-${emp.role}">${emp.role || ''}</span></h3>
            <p><i class="fa-solid fa-envelope"></i> ${highlight(emp.email)}</p>
            <p><i class="fa-solid fa-phone"></i> ${highlight(emp.phone)}</p>
            <div class="actions">
                <button class="edit" onclick="editEmp(${index})" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="delete" onclick="deleteEmp(${index})" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
        empCards.appendChild(card);
    });
    totalCount.textContent=count;
    localStorage.setItem('employees',JSON.stringify(employees));
}

// Add / Update
empForm.addEventListener('submit', e=>{
    e.preventDefault();
    const id=document.getElementById('empId').value;
    const name=document.getElementById('name').value.trim();
    const email=document.getElementById('email').value.trim();
    const phone=document.getElementById('phone').value.trim();
    const role=document.getElementById('role').value;
    const avatarFile=document.getElementById('avatarFile').files[0];

    if(!/^\S+@\S+\.\S+$/.test(email)){ showToast("Invalid email!"); return; }
    if(!/^\d{10}$/.test(phone)){ showToast("Phone must be 10 digits!"); return; }

    if(id===''){
        let newEmp={name,email,phone,role,new:true};
        if(avatarFile){
            const reader=new FileReader();
            reader.onload=function(e){ newEmp.avatar=e.target.result; employees.push(newEmp); renderCards(searchInput.value.toLowerCase()); showToast("Team member added!"); }
            reader.readAsDataURL(avatarFile);
        } else { employees.push(newEmp); renderCards(searchInput.value.toLowerCase()); showToast("Team member added!"); }
    } else {
        let emp=employees[id];
        emp.name=name; emp.email=email; emp.phone=phone; emp.role=role; emp.edited=true;
        if(avatarFile){
            const reader=new FileReader();
            reader.onload=function(e){ emp.avatar=e.target.result; renderCards(searchInput.value.toLowerCase()); showToast("Team member updated!"); }
            reader.readAsDataURL(avatarFile);
        } else { renderCards(searchInput.value.toLowerCase()); showToast("Team member updated!"); }
    }
    empForm.reset(); document.getElementById('empId').value='';
});

// Edit
function editEmp(index){
    const emp=employees[index];
    document.getElementById('empId').value=index;
    document.getElementById('name').value=emp.name;
    document.getElementById('email').value=emp.email;
    document.getElementById('phone').value=emp.phone;
    document.getElementById('role').value=emp.role;
}

// Delete
function deleteEmp(index){
    if(confirm("Delete this team member?")){ employees.splice(index,1); showToast("Team member deleted!"); renderCards(searchInput.value.toLowerCase()); }
}

// Search
searchInput.addEventListener('input', ()=>renderCards(searchInput.value.toLowerCase()));

// Sort
function sortTable(key){
    employees.sort((a,b)=>{
        if(a[key]<b[key]) return sortOrder[key]? -1:1;
        if(a[key]>b[key]) return sortOrder[key]? 1:-1;
        return 0;
    });
    sortOrder[key]=!sortOrder[key];
    renderCards(searchInput.value.toLowerCase());
}

// Dark/Light Mode
toggleThemeBtn.addEventListener('click', ()=>{
    darkMode = !darkMode;
    document.body.classList.toggle('dark-mode', darkMode);
});

// Initial Render
renderCards();
