const API_URL = "https://my-memo-api.matt9293.workers.dev";

const memoList = document.getElementById('memo-list');
const memoTitle = document.getElementById('memo-title');
const memoArea = document.getElementById('memo-area');
const saveBtn = document.getElementById('save-btn');
const newMemoBtn = document.getElementById('new-memo-btn');
const statusMsg = document.getElementById('status-msg');

let currentActiveTitle = "";

function showStatus(text, isError = false) {
    statusMsg.innerText = text;
    statusMsg.style.color = isError ? "#e84118" : "#44bd32";
    setTimeout(() => { statusMsg.innerText = ""; }, 3000);
}

// 1. 서버에서 메모 목록 받아와 사이드바 그리기
async function fetchMemoList() {
    try {
        const response = await fetch(`${API_URL}/list`);
        const data = await response.json();
        
        memoList.innerHTML = "";
        data.titles.forEach(title => {
            const li = document.createElement('li');
            li.innerText = title;
            if(title === currentActiveTitle) li.classList.add('active');
            
            // 리스트 클릭 시 메모 본문 불러오기
            li.addEventListener('click', (e) => {
                if(e.target.classList.contains('delete-btn')) return; // 삭제버튼 누른거면 패스
                selectMemo(title);
            });

            // 삭제 버튼 추가
            const delBtn = document.createElement('button');
            delBtn.className = 'delete-btn';
            delBtn.innerText = '❌';
            delBtn.addEventListener('click', () => deleteMemo(title));
            
            li.appendChild(delBtn);
            memoList.appendChild(li);
        });
    } catch (error) {
        console.error(error);
        showStatus("❌ 목록 로드 실패", true);
    }
}

// 2. 특정 메모 선택해서 내용 가져오기
async function selectMemo(title) {
    try {
        statusMsg.innerText = "불러오는 중...";
        const response = await fetch(`${API_URL}/get?title=${encodeURIComponent(title)}`);
        const data = await response.json();
        
        currentActiveTitle = title;
        memoTitle.value = title;
        memoTitle.disabled = true; // 저장된 메모는 제목 수정 불가 (삭제 후 재생성 유도)
        memoArea.value = data.content || "";
        
        showStatus("🔄 메모를 불러왔습니다.");
        fetchMemoList(); // 활성화 클래스 표시를 위해 리스트 갱신
    } catch (error) {
        showStatus("❌ 메모 로드 실패", true);
    }
}

// 3. 메모 저장하기 (새 메모 등록 또는 기존 메모 수정)
async function saveMemo() {
    const title = memoTitle.value.trim();
    const content = memoArea.value;

    if (!title) {
        showStatus("⚠️ 제목을 입력해주세요.", true);
        return;
    }

    try {
        statusMsg.innerText = "저장 중...";
        const response = await fetch(`${API_URL}/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, content })
        });

        if (response.ok) {
            showStatus("💾 클라우드 저장 완료!");
            currentActiveTitle = title;
            memoTitle.disabled = true;
            fetchMemoList();
        } else {
            showStatus("❌ 저장 실패", true);
        }
    } catch (error) {
        showStatus("❌ 네트워크 에러", true);
    }
}

// 4. 메모 삭제하기
async function deleteMemo(title) {
    if(!confirm(`'${title}' 메모를 삭제하시겠습니까?`)) return;

    try {
        statusMsg.innerText = "삭제 중...";
        const response = await fetch(`${API_URL}/delete?title=${encodeURIComponent(title)}`, {
            method: "DELETE"
        });

        if (response.ok) {
            showStatus("🗑️ 삭제 완료");
            if (currentActiveTitle === title) {
                resetEditor();
            }
            fetchMemoList();
        } else {
            showStatus("❌ 삭제 실패", true);
        }
    } catch (error) {
        showStatus("❌ 네트워크 에러", true);
    }
}

// 에디터 초기화 (새 메모 작성용)
function resetEditor() {
    currentActiveTitle = "";
    memoTitle.value = "";
    memoTitle.disabled = false;
    memoArea.value = "";
}

newMemoBtn.addEventListener('click', resetEditor);
saveBtn.addEventListener('click', saveMemo);

// 초기 실행
window.addEventListener('DOMContentLoaded', fetchMemoList);