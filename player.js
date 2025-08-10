const musicPlayer = {
    // Hằng số và trạng thái
    NEXT_SONG: 1,
    PREV_SONG: -1,
    PREV_RESET_TIME: 2,
    STORAGE_KEYS: {
        LOOP_MODE: "musicPlayer_loopMode",
        SHUFFLE_MODE: "musicPlayer_shuffleMode",
    },
    currentSongIndex: 0,
    isPlaying: false,
    isLoopMode: false,
    isShuffleMode: false,

    // Element DOM
    playlistContainer: document.querySelector(".playlist"),
    playToggleBtn: document.querySelector(".btn-toggle-play"),
    currentSongTitle: document.querySelector(".current-song-title"),
    audioPlayer: document.querySelector(".audio-player"),
    playIcon: document.querySelector(".play-icon"),
    prevBtn: document.querySelector(".btn-prev"),
    nextBtn: document.querySelector(".btn-next"),
    loopBtn: document.querySelector(".btn-loop"),
    shuffleBtn: document.querySelector(".btn-shuffle"),
    progressBar: document.querySelector(".progress-bar"),
    cdThumb: document.querySelector(".cd-thumb"),
    currentTimeDisplay: document.querySelector(".current-time"),
    totalTimeDisplay: document.querySelector(".total-time"),

    // Danh sách bài hát
    songList: [
        {
            id: 1,
            filePath: "./songs/NangDuoiChanMay.mp3",
            title: "Nắng Dưới Chân Mây",
            artist: "Nguyễn Hữu Kha",
            thumb: "./images/NangDuoiChanMay.jpg",
        },
        {
            id: 2,
            filePath: "./songs/DuChoMaiVeSau.mp3",
            title: "Dù Cho Mai Về Sau",
            artist: "Bùi Trường Linh",
            thumb: "./images/DuChoMaiVeSau.jpg",
        },
        {
            id: 3,
            filePath: "./songs/duong-toi-cho-em-ve.mp3",
            title: "Đường Tôi Chở Em Về",
            artist: "Bùi Trường Linh",
            thumb: "./images/DuongToiChoEmVe.jpg",
        },
        {
            id: 4,
            filePath: "./songs/EmKhacGiHoa.mp3",
            title: "Em Khác Gì Hoa",
            artist: "Lil Zpoet",
            thumb: "./images/EmKhacGiHoa.jpg",
        },

        {
            id: 5,
            filePath: "./songs/TinhYeuMauHong.mp3",
            title: "Tình Yêu Màu Hồng",
            artist: "Hồ Văn Quý",
            thumb: "./images/TinhYeuMauHong.jpg",
        },
    ],

    // Hàm khởi tạo
    initialize() {
        this.loadPlayerState();
        this.setupCurrentSong();
        this.renderPlaylist();
        this.setupEventListeners();
    },

    // Load trạng thái từ localStorage
    loadPlayerState() {
        this.isLoopMode = localStorage.getItem(this.STORAGE_KEYS.LOOP_MODE) === "true";
        this.isShuffleMode = localStorage.getItem(this.STORAGE_KEYS.SHUFFLE_MODE) === "true";
        this.updateLoopButtonState();
        this.updateShuffleButtonState();
    },

    // Thiết lập tất cả các sự kiện
    setupEventListeners() {
        // Tạo hiệu ứng animation cho CD và tạm dừng ngay
        const cdThumbAnimate = this.cdThumb.animate(
            [{ transform: "rotate(360deg)" }],
            {
                duration: 10000, // 10 giây 1 vòng
                iterations: Infinity,
            }
        );
        cdThumbAnimate.pause();

        // Sự kiện click nút play/pause
        this.playToggleBtn.onclick = this.togglePlayPause.bind(this);

        // Sự kiện khi audio bắt đầu phát
        this.audioPlayer.onplay = () => {
            this.isPlaying = true;
            this.playIcon.classList.remove("fa-play");
            this.playIcon.classList.add("fa-pause");
            cdThumbAnimate.play();
        };

        // Sự kiện khi audio bị dừng
        this.audioPlayer.onpause = () => {
            this.isPlaying = false;
            this.playIcon.classList.remove("fa-pause");
            this.playIcon.classList.add("fa-play");
            cdThumbAnimate.pause();
        };

        // Sự kiện click nút bài trước/sau
        this.prevBtn.onclick = () => this.handleSongNavigation(this.PREV_SONG);
        this.nextBtn.onclick = () => this.handleSongNavigation(this.NEXT_SONG);

        // Sự kiện toggle lặp lại
        this.loopBtn.onclick = () => {
            this.isLoopMode = !this.isLoopMode;
            this.updateLoopButtonState();
            localStorage.setItem(this.STORAGE_KEYS.LOOP_MODE, this.isLoopMode);
        };

        // Sự kiện toggle ngẫu nhiên
        this.shuffleBtn.onclick = () => {
            this.isShuffleMode = !this.isShuffleMode;
            this.updateShuffleButtonState();
            localStorage.setItem(
                this.STORAGE_KEYS.SHUFFLE_MODE,
                this.isShuffleMode
            );
        };

        // Sự kiện cập nhật thanh tiến trình
        this.audioPlayer.ontimeupdate = () => {
            if (this.progressBar.seeking) return;
            const progressPercent = (this.audioPlayer.currentTime / this.audioPlayer.duration) * 100;
            this.progressBar.value = progressPercent || 0;
            this.updateSongTime();
        };

        // Sự kiện tua nhạc
        this.progressBar.oninput = () => {
            this.progressBar.seeking = true;
            const targetPercent = +this.progressBar.value;
            const seekTime = (this.audioPlayer.duration / 100) * targetPercent;
            this.audioPlayer.currentTime = seekTime;
        };
        this.progressBar.onchange = () => {
            this.progressBar.seeking = false;
        };

        // Sự kiện khi bài hát kết thúc
        this.audioPlayer.onended = () => {
            this.handleSongNavigation(this.NEXT_SONG);
        };

        // Sự kiện click vào playlist
        this.playlistContainer.onclick = (e) => {
            const songNode = e.target.closest(".song:not(.active)");
            if (songNode) {
                this.currentSongIndex = Number(songNode.dataset.index);
                this.setupCurrentSong();
                this.renderPlaylist();
                this.audioPlayer.play();
            }
        };
    },

    // Xử lý điều hướng bài hát
    handleSongNavigation(direction) {
        if (this.isLoopMode && direction === this.NEXT_SONG) {
            this.audioPlayer.currentTime = 0;
            this.audioPlayer.play();
            return;
        }

        if (
            direction === this.PREV_SONG &&
            this.audioPlayer.currentTime > this.PREV_RESET_TIME
        ) {
            this.audioPlayer.currentTime = 0;
            return;
        }

        if (this.isShuffleMode) {
            this.currentSongIndex = this.getRandomSongIndex();
        } else {
            this.currentSongIndex += direction;
        }

        this.handleNewSongIndex();
        this.audioPlayer.play();
    },

    // Lấy index ngẫu nhiên (không trùng bài hiện tại)
    getRandomSongIndex() {
        if (this.songList.length <= 1) return this.currentSongIndex;
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.songList.length);
        } while (randomIndex === this.currentSongIndex);
        return randomIndex;
    },

    // Xử lý khi có index bài hát mới
    handleNewSongIndex() {
        this.currentSongIndex =
            (this.currentSongIndex + this.songList.length) % this.songList.length;
        this.setupCurrentSong();
        this.renderPlaylist();
    },

    // Cập nhật trạng thái nút lặp lại
    updateLoopButtonState() {
        this.loopBtn.classList.toggle("active", this.isLoopMode);
    },

    // Cập nhật trạng thái nút ngẫu nhiên
    updateShuffleButtonState() {
        this.shuffleBtn.classList.toggle("active", this.isShuffleMode);
    },

    // Thiết lập bài hát hiện tại
    setupCurrentSong() {
        const currentSong = this.getCurrentSong();
        this.currentSongTitle.textContent = currentSong.title;
        this.cdThumb.style.backgroundImage = `url('${currentSong.thumb}')`;
        this.audioPlayer.src = currentSong.filePath;

        // Cần lắng nghe sự kiện 'loadedmetadata' để đảm bảo duration có sẵn
        this.audioPlayer.onloadedmetadata = () => {
            this.updateSongTime();
        };
    },

    // Format thời gian từ giây sang MM:SS
    formatTime(seconds) {
        const date = new Date(null);
        date.setSeconds(seconds || 0);
        return date.toISOString().substr(14, 5);
    },

    // Cập nhật hiển thị thời gian
    updateSongTime() {
        this.totalTimeDisplay.textContent = this.formatTime(
            this.audioPlayer.duration
        );
        this.currentTimeDisplay.textContent = this.formatTime(
            this.audioPlayer.currentTime
        );
    },

    // Lấy thông tin bài hát hiện tại
    getCurrentSong() {
        return this.songList[this.currentSongIndex];
    },

    // Bật/tắt nhạc
    togglePlayPause() {
        if (this.audioPlayer.paused) {
            this.audioPlayer.play();
        } else {
            this.audioPlayer.pause();
        }
    },

    // Render danh sách bài hát
    renderPlaylist() {
        const playlistHTML = this.songList
            .map((song, index) => {
                const isCurrentSong = index === this.currentSongIndex;
                return `
                <div class="song ${
                    isCurrentSong ? "active" : ""
                }" data-index="${index}">
                    <div class="thumb" style="background-image: url('${
                        song.thumb
                    }');"></div>
                    <div class="body">
                        <h3 class="title">${this.escapeHTML(song.title)}</h3>
                        <p class="author">${this.escapeHTML(song.artist)}</p>
                    </div>
                    <div class="option">
                        <i class="fas fa-ellipsis-h"></i>
                    </div>
                </div>`;
            })
            .join("");
        this.playlistContainer.innerHTML = playlistHTML;
        this.scrollToActiveSong();
    },

    // Chống tấn công XSS
    escapeHTML(str) {
        if (typeof str !== "string") return "";
        const tempDiv = document.createElement("div");
        tempDiv.textContent = str;
        return tempDiv.innerHTML;
    },

    // Tự động cuộn đến bài đang phát
    scrollToActiveSong() {
        setTimeout(() => {
            const activeSong = document.querySelector(".song.active");
            if (activeSong) {
                activeSong.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                });
            }
        }, 300);
    },
};

// Khởi tạo trình phát nhạc khi trang đã tải xong
document.addEventListener("DOMContentLoaded", () => {
    musicPlayer.initialize();
});
