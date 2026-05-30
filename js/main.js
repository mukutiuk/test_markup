(function () {
  let INITIAL_VISIBLE_COUNT = 8;
  let LOAD_STEP = 4;
  let posts = sortPostsByDate(window.monblanPosts || []);
  let currentView = "tiles";
  let visibleCount = INITIAL_VISIBLE_COUNT;
  let isLoadingMore = false;

  let postsContainer = document.getElementById("posts");
  let loadMoreButton = document.getElementById("load-more");
  let viewButtons = document.querySelectorAll("[data-view]");
  let canvasLabel = document.getElementById("canvas-label");

  function parseDateValue(value) {
    if (!value) {
      return null;
    }

    let parts = value.split(/[-_.]/).map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return null;
    }

    let day = parts[0];
    let month = parts[1] - 1;
    let year = parts[2];
    let parsedDate = new Date(year, month, day);

    parsedDate.setHours(0, 0, 0, 0);

    return parsedDate.getTime();
  }

  function parsePostDate(value) {
    return parseDateValue(value) || 0;
  }

  function sortPostsByDate(postsList) {
    return postsList.slice().sort(function (firstPost, secondPost) {
      return parsePostDate(secondPost.date) - parsePostDate(firstPost.date);
    });
  }

  function getFilteredPosts() {
    let fromTimestamp = parseDateValue(document.getElementById("date-from").value);
    let toTimestamp = parseDateValue(document.getElementById("date-to").value);

    return posts.filter(function (post) {
      let postTimestamp = parsePostDate(post.date);

      if (fromTimestamp && postTimestamp < fromTimestamp) {
        return false;
      }

      if (toTimestamp && postTimestamp > toTimestamp) {
        return false;
      }

      return true;
    });
  }

  function resetVisiblePosts() {
    visibleCount = INITIAL_VISIBLE_COUNT;
    renderPosts();
  }

  function metricTemplate(iconName, count) {
    return (
      '<span class="metric">' +
      '<span class="icon icon--' +
      iconName +
      '" aria-hidden="true"></span>' +
      "<span>" +
      count +
      "</span>" +
      "</span>"
    );
  }

  function cardTemplate(post) {
    return (
      '<article class="post-card">' +
      '<img class="post-card__image" src="' +
      post.image +
      '" alt="Post image" loading="lazy" />' +
      '<div class="post-card__body">' +
      '<div class="post-card__columns">' +
      "<div>" +
      '<h2 class="post-card__title">' +
      post.title +
      "</h2>" +
      '<div class="post-card__metrics">' +
      metricTemplate("heart", post.todayLikes) +
      metricTemplate("comment", post.todayComments) +
      "</div>" +
      "</div>" +
      "<div>" +
      '<p class="post-card__date">' +
      post.date +
      "</p>" +
      '<div class="post-card__metrics">' +
      metricTemplate("heart", post.dateLikes) +
      metricTemplate("comment", post.dateComments) +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="post-card__upload">' +
      '<p class="post-card__upload-title">' +
      post.uploadTitle +
      "</p>" +
      '<p class="post-card__upload-date">' +
      post.uploadDate +
      "</p>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function rowTemplate(post) {
    return (
      '<article class="post-row">' +
      '<img class="post-row__thumb" src="' +
      post.image +
      '" alt="Post image" loading="lazy" />' +
      '<div class="post-row__cell">' +
      '<h2 class="post-row__title">' +
      post.title +
      "</h2>" +
      '<div class="post-row__metric-line">' +
      metricTemplate("heart", post.todayLikes) +
      metricTemplate("comment", post.todayComments) +
      "</div>" +
      "</div>" +
      '<div class="post-row__cell post-row__cell--date">' +
      '<p class="post-row__date">' +
      post.date +
      "</p>" +
      '<div class="post-row__metric-line">' +
      metricTemplate("heart", post.dateLikes) +
      metricTemplate("comment", post.dateComments) +
      "</div>" +
      "</div>" +
      '<div class="post-row__cell post-row__cell--upload">' +
      '<p class="post-row__upload-title">' +
      post.uploadTitle +
      "</p>" +
      '<p class="post-row__upload-date">' +
      post.uploadDate +
      "</p>" +
      "</div>" +
      "</article>"
    );
  }

  function renderPosts() {
    let template = currentView === "tiles" ? cardTemplate : rowTemplate;
    let filteredPosts = getFilteredPosts();

    postsContainer.className = "posts posts--" + currentView;
    postsContainer.innerHTML = filteredPosts
      .slice(0, visibleCount)
      .map(template)
      .join("");
    loadMoreButton.hidden = visibleCount >= filteredPosts.length;
  }

  function setView(view) {
    currentView = view;
    viewButtons.forEach(function (button) {
      let isActive = button.dataset.view === view;
      button.classList.toggle("view-switcher__button--active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    if (canvasLabel) {
      canvasLabel.textContent = view === "tiles" ? "Tiles" : "Rows";
    }

    renderPosts();
  }

  function initViewSwitcher() {
    viewButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setView(button.dataset.view);
      });
    });
  }

  function initLoadMore() {
    loadMoreButton.addEventListener("click", function () {
      if (isLoadingMore) {
        return;
      }

      isLoadingMore = true;
      loadMoreButton.classList.add("load-more--loading");
      loadMoreButton.disabled = true;
      loadMoreButton.setAttribute("aria-busy", "true");

      window.setTimeout(function () {
        visibleCount = Math.min(
          visibleCount + LOAD_STEP,
          getFilteredPosts().length
        );
        isLoadingMore = false;
        loadMoreButton.classList.remove("load-more--loading");
        loadMoreButton.disabled = false;
        loadMoreButton.setAttribute("aria-busy", "false");
        renderPosts();
      }, 550);
    });
  }

  function initDatepickers() {
    let sharedOptions = {
      allowInput: true,
      dateFormat: "d_m_Y",
      disableMobile: true,
      monthSelectorType: "static",
    };

    if (typeof window.flatpickr === "function") {
      window.flatpickr(
        "#date-from",
        Object.assign({}, sharedOptions, {
          onChange: resetVisiblePosts,
        })
      );

      window.flatpickr("#date-to", {
        allowInput: true,
        dateFormat: "d_m_Y",
        defaultDate: "2016-08-09",
        disableMobile: true,
        monthSelectorType: "static",
        onChange: resetVisiblePosts,
      });
    } else {
      document.getElementById("date-to").value = "09_08_2016";
    }

    document.querySelectorAll("[data-clear-for]").forEach(function (button) {
      button.addEventListener("click", function () {
        let input = document.getElementById(button.dataset.clearFor);
        if (input && input._flatpickr) {
          input._flatpickr.clear();
        } else if (input) {
          input.value = "";
        }

        resetVisiblePosts();
      });
    });

    document.querySelectorAll("[data-open-for]").forEach(function (button) {
      button.addEventListener("click", function () {
        let input = document.getElementById(button.dataset.openFor);
        if (input && input._flatpickr) {
          input._flatpickr.open();
        } else if (input) {
          input.focus();
        }
      });
    });

    document.querySelectorAll(".date-field__input").forEach(function (input) {
      input.addEventListener("change", resetVisiblePosts);
    });
  }

  initViewSwitcher();
  initLoadMore();
  initDatepickers();
  renderPosts();
})();
