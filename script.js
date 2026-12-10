
const siteName = document.getElementById("siteName");
const siteURL = document.getElementById("siteURL");
const siteCategory = document.getElementById("siteCategory");

const addButton = document.getElementById("addButton");
const linkList = document.getElementById("linkList");
const linkCount = document.getElementById("linkCount");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

// 기본 사이트 15개
const defaultLinks = [

    // 게임
    { name: "Poki", url: "https://poki.com/kr", category: "게임" },
    { name: "CrazyGames", url: "https://www.crazygames.com", category: "게임" },
    { name: "Roblox", url: "https://www.roblox.com", category: "게임" },

    // 음악
    { name: "Spotify", url: "https://open.spotify.com", category: "음악" },
    { name: "YouTube Music", url: "https://music.youtube.com", category: "음악" },
    { name: "Melon", url: "https://www.melon.com", category: "음악" },

    // 영상
    { name: "YouTube", url: "https://www.youtube.com", category: "영상" },
    { name: "Netflix", url: "https://www.netflix.com", category: "영상" },
    { name: "Disney+", url: "https://www.disneyplus.com", category: "영상" },

    // 기타
    { name: "Google", url: "https://www.google.com", category: "기타" },
    { name: "Naver", url: "https://www.naver.com", category: "기타" },
    { name: "Wikipedia", url: "https://www.wikipedia.org", category: "기타" },
    { name: "GitHub", url: "https://github.com", category: "기타" },
    { name: "Canva", url: "https://www.canva.com", category: "기타" },
    { name: "ChatGPT", url: "https://chatgpt.com", category: "기타" }

];

// 기본 사이트 주소 목록
const defaultURLs = new Set(
    defaultLinks.map(item => item.url)
);

// 이전 버전에서 기본으로 제공했던 사이트
const oldDefaultURLs = new Set([
    "https://www.youtube.com",
    "https://www.naver.com",
    "https://www.google.com",
    "https://poki.com/kr"
]);

// 저장된 링크 불러오기
let savedLinks;

try {
    savedLinks = JSON.parse(localStorage.getItem("linkTubeLinks"));
} catch {
    savedLinks = null;
}

let links;

if (!Array.isArray(savedLinks)) {

    links = [...defaultLinks];

} else {

    // 이전 기본 사이트를 제거하고 사용자 링크는 유지
    const customLinks = savedLinks.filter(function(item) {
        return !oldDefaultURLs.has(item.url);
    });

    links = [
        ...defaultLinks,
        ...customLinks.filter(function(item) {
            return !defaultURLs.has(item.url);
        })
    ];

}

// 카테고리 없는 기존 데이터 보정
links.forEach(function(item) {
    if (!item.category) {
        item.category = "기타";
    }
});

let editingIndex = -1;


// 카테고리별 기본 아이콘
const categoryIcons = {
    "게임": "🎮",
    "음악": "🎵",
    "영상": "🎬",
    "기타": "🌐"
};


// 사이트 로고 만들기
function createSiteLogo(url) {

    const logoBox = document.createElement("div");
    logoBox.className = "site-logo";

    const logoImage = document.createElement("img");
    const fallbackIcon = document.createElement("span");

    fallbackIcon.className = "fallback-icon";
    fallbackIcon.textContent = "🌐";

    try {

        // 주소에서 사이트 도메인 추출
        const hostname = new URL(url).hostname;

        // Google Favicon 서비스를 이용해 로고 불러오기
        logoImage.src =
            "https://www.google.com/s2/favicons?domain=" +
            encodeURIComponent(hostname) +
            "&sz=64";

        logoImage.alt = "사이트 로고";
        logoImage.loading = "lazy";

        // 로고를 불러오지 못하면 기본 아이콘 표시
        logoImage.addEventListener("error", function() {
            logoImage.style.display = "none";
            fallbackIcon.style.display = "block";
        });

    } catch {

        logoImage.style.display = "none";
        fallbackIcon.style.display = "block";

    }

    logoBox.appendChild(logoImage);
    logoBox.appendChild(fallbackIcon);

    return logoBox;

}


// 링크 화면에 표시하기
function showLinks() {

    linkList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredLinks = links
        .map(function(item, index) {
            return { ...item, originalIndex: index };
        })
        .filter(function(item) {

            const matchesSearch =
                item.name.toLowerCase().includes(searchText);

            const matchesCategory =
                selectedCategory === "전체" ||
                item.category === selectedCategory;

            return matchesSearch && matchesCategory;

        });

    linkCount.textContent = filteredLinks.length + " LINKS";

    // 검색 결과가 없을 때
    if (filteredLinks.length === 0) {

        const message = document.createElement("li");

        message.textContent = links.length === 0
            ? "아직 등록된 링크가 없습니다."
            : "검색 결과가 없습니다.";

        message.className = "empty-message";
        linkList.appendChild(message);

        return;
    }

    filteredLinks.forEach(function(item) {

        const index = item.originalIndex;

        const newLink = document.createElement("li");

        const linkInfo = document.createElement("div");
        const linkText = document.createElement("div");

        const link = document.createElement("a");
        const categoryLabel = document.createElement("span");

        const buttonArea = document.createElement("div");
        const editButton = document.createElement("button");
        const deleteButton = document.createElement("button");

        // 사이트 로고
        const logo = createSiteLogo(item.url);

        // 사이트 이름
        link.textContent = item.name;
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        // 카테고리 표시
        categoryLabel.textContent =
            (categoryIcons[item.category] || "🌐") +
            " " + item.category;

        categoryLabel.className = "category-label";

        // 사이트 정보 배치
        linkText.className = "link-text";
        linkText.appendChild(link);
        linkText.appendChild(categoryLabel);

        linkInfo.className = "link-info";
        linkInfo.appendChild(logo);
        linkInfo.appendChild(linkText);

        // 버튼 영역
        buttonArea.className = "button-area";

        // 수정 버튼
        editButton.textContent = "수정";
        editButton.className = "edit-button";

        editButton.addEventListener("click", function() {

            siteName.value = item.name;
            siteURL.value = item.url;
            siteCategory.value = item.category;

            editingIndex = index;

            addButton.textContent = "수정 완료";
            siteName.focus();

        });

        // 삭제 버튼
        deleteButton.textContent = "삭제";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {

            links.splice(index, 1);

            if (editingIndex === index) {

                editingIndex = -1;
                siteName.value = "";
                siteURL.value = "";
                addButton.textContent = "+ 링크 추가";

            } else if (editingIndex > index) {

                editingIndex--;

            }

            saveLinks();
            showLinks();

        });

        buttonArea.appendChild(editButton);
        buttonArea.appendChild(deleteButton);

        newLink.appendChild(linkInfo);
        newLink.appendChild(buttonArea);

        linkList.appendChild(newLink);

    });

}


// 링크 저장하기
function saveLinks() {

    localStorage.setItem(
        "linkTubeLinks",
        JSON.stringify(links)
    );

}


// 검색 기능
searchInput.addEventListener("input", function() {
    showLinks();
});


// 카테고리 필터
categoryFilter.addEventListener("change", function() {
    showLinks();
});


// 링크 추가 및 수정
addButton.addEventListener("click", function() {

    const name = siteName.value.trim();
    const url = siteURL.value.trim();
    const category = siteCategory.value;

    if (name === "" || url === "") {
        alert("이름과 주소를 입력해 주세요!");
        return;
    }

    let validURL;

    try {
        validURL = new URL(url);
    } catch {
        alert("올바른 주소를 입력해 주세요!");
        return;
    }

    if (
        validURL.protocol !== "http:" &&
        validURL.protocol !== "https:"
    ) {
        alert("HTTP 또는 HTTPS 주소만 입력해 주세요!");
        return;
    }

    const newItem = {
        name: name,
        url: validURL.href,
        category: category
    };

    if (editingIndex === -1) {

        links.push(newItem);

    } else {

        links[editingIndex] = newItem;

        editingIndex = -1;
        addButton.textContent = "+ 링크 추가";

    }

    saveLinks();
    showLinks();

    siteName.value = "";
    siteURL.value = "";
    siteCategory.value = "기타";

});


// 처음 실행
saveLinks();
showLinks();
