/**
 * Combined Homepage Script (Single Column Chronological)
 * 
 * This script loads both research articles and writeups for the homepage,
 * displaying them in a single column ordered by publication date
 */

document.addEventListener('DOMContentLoaded', function() {
    // Number of featured items to display total
    const totalFeaturedCount = 5;
    
    // Function to create HTML for any content item
    function createContentHTML(item, type) {
        // Check if the item is new based on type
        const isNew = type === 'research' ? isNewArticle(item.date) : isNewWriteup(item.date);
        const newBadge = isNew ? '<span class="new-badge">NEW</span>' : '';

        // Limit to 3 tags for homepage
        const tagsHTML = (item.tags || []).slice(0, 3)
            .map(tag => `<span class="article-tag">${tag}</span>`).join('');

        // Extract first paragraph of summary or limit to 120 chars for single column
        let summary = item.summary;
        if (summary && summary.length > 120) {
            summary = summary.substring(0, 117) + '...';
        }

        return `
            <article class="ct-card ${type === 'writeup' ? 'writeup' : ''}">
                <div class="ct-card-meta">
                    <span class="ct-card-type">${type}</span>
                    <span class="ct-card-date">${formatDate(item.date)}</span>
                    ${newBadge}
                    <div class="article-tags">${tagsHTML}</div>
                </div>
                <h3 class="ct-card-title article-title"><a href="${item.url}">${item.title}</a></h3>
                ${item.description ? `<p class="ct-card-desc">${item.description}</p>` : ''}
                ${summary ? `<p class="ct-card-excerpt">${summary}</p>` : ''}
                <div class="ct-card-foot">
                    ${item.author ? `<span class="ct-card-author">${item.profile_picture ? `<img src="${item.profile_picture}" alt="${item.author}" class="ct-card-avatar">` : ''}${item.author}</span>` : '<span></span>'}
                    <a href="${item.url}" class="read-more ct-card-more">Read More</a>
                </div>
            </article>
        `;
    }
    
    // Load and combine both content types
    async function loadCombinedContent() {
        const combinedContainer = document.getElementById('combinedContent');
        
        try {
            // Load both data sources in parallel
            const [researchResponse, writeupsResponse] = await Promise.all([
                fetch('/research/articles.json'),
                fetch('/writeups/writeups.json')
            ]);
            
            let allContent = [];
            
            // Process research articles
            if (researchResponse.ok) {
                const researchArticles = await researchResponse.json();
                const researchItems = researchArticles.map(article => ({
                    ...article,
                    type: 'research',
                    dateObj: new Date(article.date)
                }));
                allContent = allContent.concat(researchItems);
            }
            
            // Process writeups
            if (writeupsResponse.ok) {
                const writeups = await writeupsResponse.json();
                const writeupItems = writeups.map(writeup => ({
                    ...writeup,
                    type: 'writeup',
                    dateObj: new Date(writeup.date)
                }));
                allContent = allContent.concat(writeupItems);
            }
            
            // Sort all content by date (newest first)
            allContent.sort((a, b) => b.dateObj - a.dateObj);
            
            // Get the featured items
            const featuredContent = allContent.slice(0, totalFeaturedCount);
            
            // Generate HTML for all items
            let combinedHTML = '';
            featuredContent.forEach(item => {
                combinedHTML += createContentHTML(item, item.type);
            });
            
            // Update the container
            combinedContainer.innerHTML = combinedHTML;
            
            // Process backticks in article titles
            processArticleTitleBackticks();
            
            // If no content found
            if (featuredContent.length === 0) {
                combinedContainer.innerHTML = `
                    <div style="text-align: center; padding: 40px; color: var(--overlay2);">
                        <h3>No content available at this time</h3>
                        <p>Check back soon for new research articles and writeups!</p>
                        <div style="margin-top: 20px;">
                            <a href="/research/" style="color: var(--blue); margin-right: 20px;">Browse Research</a>
                            <a href="/writeups/" style="color: var(--green);">Browse Writeups</a>
                        </div>
                    </div>
                `;
            }
            
        } catch (error) {
            console.error('Error loading content:', error);
            combinedContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: var(--overlay2);">
                    <h3>Failed to load content</h3>
                    <p>Please try refreshing the page or visit our content sections directly.</p>
                    <div style="margin-top: 20px;">
                        <a href="/research/" style="color: var(--blue); margin-right: 20px;">Visit Research</a>
                        <a href="/writeups/" style="color: var(--green);">Visit Writeups</a>
                    </div>
                </div>
            `;
        }
    }
    
    // Process backticks in article titles
    function processArticleTitleBackticks() {
        const titles = document.querySelectorAll('.article-title a');
        titles.forEach(titleLink => {
            const text = titleLink.innerHTML;
            const processed = text.replace(/`([^`]+)`/g, '<code>$1</code>');
            titleLink.innerHTML = processed;
        });
    }
    
    // Load the combined content
    loadCombinedContent();
});