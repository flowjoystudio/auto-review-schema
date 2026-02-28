(function () {
  "use strict";

  function generateReviewSchema() {
    if (document.querySelector("script[data-flowjoy='review-schema']")) return;

    var list = document.querySelector("[fj-review='list']");
    if (!list) return;

    // Item reviewed — read once from wrapper
    var itemName = list.getAttribute("fj-review-item-name");
    var itemType = list.getAttribute("fj-review-item-type") || "Product";
    var itemId = list.getAttribute("fj-review-item-id") || null;

    // Aggregate rating — read once from wrapper
    var aggregateValue = list.getAttribute("fj-review-aggregate-value");
    var aggregateCount = list.getAttribute("fj-review-aggregate-count");
    var bestRating = list.getAttribute("fj-review-best-rating") || "5";

    if (!itemName) return;

    // Build itemReviewed block
    var itemReviewed = {
      "@type": itemType,
      "name": itemName
    };
    if (itemId) itemReviewed["@id"] = itemId;

    // Build aggregateRating block if both values present
    var aggregateRating = null;
    if (aggregateValue && aggregateCount) {
      aggregateRating = {
        "@type": "AggregateRating",
        "ratingValue": aggregateValue,
        "ratingCount": aggregateCount,
        "bestRating": bestRating
      };
    }

    // Collect individual reviews
    var items = list.querySelectorAll("[fj-review='item']");
    if (!items || items.length === 0) return;

    var reviews = [];

    items.forEach(function (el) {
      var reviewBody = el.getAttribute("fj-review-body");
      var authorName = el.getAttribute("fj-review-author");
      var ratingValue = el.getAttribute("fj-review-rating");

      // Skip if any required field is missing
      if (!reviewBody || !authorName || !ratingValue) return;

      // Build author block
      var author = {
        "@type": "Person",
        "name": authorName
      };

      var jobTitle = el.getAttribute("fj-review-job-title");
      if (jobTitle) author.jobTitle = jobTitle;

      var worksFor = el.getAttribute("fj-review-works-for");
      if (worksFor) {
        author.worksFor = {
          "@type": "Organization",
          "name": worksFor
        };
        var worksForSameAs = el.getAttribute("fj-review-works-for-same-as");
        if (worksForSameAs) author.worksFor.sameAs = worksForSameAs;
      }

      // Build review object
      var review = {
        "@type": "Review",
        "reviewBody": reviewBody,
        "author": author,
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": ratingValue,
          "bestRating": bestRating
        },
        "itemReviewed": itemReviewed
      };

      var datePublished = el.getAttribute("fj-review-date");
      if (datePublished) review.datePublished = datePublished;

      reviews.push(review);
    });

    if (reviews.length === 0 && !aggregateRating) return;

    // Build final schema — use aggregateRating wrapper if present
    var schema;

    if (aggregateRating) {
      schema = {
        "@context": "https://schema.org",
        "@type": itemType,
        "name": itemName,
        "aggregateRating": aggregateRating
      };
      if (itemId) schema["@id"] = itemId;
      if (reviews.length > 0) schema.review = reviews.length === 1 ? reviews[0] : reviews;
    } else {
      schema = reviews.length === 1 ? Object.assign({ "@context": "https://schema.org" }, reviews[0]) : reviews.map(function (r) {
        return Object.assign({ "@context": "https://schema.org" }, r);
      });
    }

    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-flowjoy", "review-schema");
    script.textContent = JSON.stringify(schema, null, 2);
    document.head.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", generateReviewSchema);
  } else {
    generateReviewSchema();
  }

})();
