document.addEventListener('DOMContentLoaded', () => {
  const LS_KEY = 'posts'

  const titleEl = document.getElementById('title')
  const contentEl = document.getElementById('content')
  const imagesEl = document.getElementById('images')
  const previewsEl = document.getElementById('image-previews')
  const postsEl = document.getElementById('posts')
  const publishBtn = document.getElementById('publishBtn')
  const clearAllBtn = document.getElementById('clearAllBtn')

  let selectedImages = [] 

  function readPosts(){
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || [] } catch { return [] }
  }
  function savePosts(posts){
    localStorage.setItem(LS_KEY, JSON.stringify(posts))
  }

  function fileToDataURL(file){
    return new Promise((resolve, reject) => {
      const fr = new FileReader()
      fr.onload = () => resolve(fr.result)
      fr.onerror = reject
      fr.readAsDataURL(file)
    })
  }

  function renderPreviews(){
    previewsEl.innerHTML = ''
    selectedImages.forEach(src => {
      const box = document.createElement('div')
      box.className = 'preview'
      const img = document.createElement('img')
      img.alt = 'Selected image preview'
      img.loading = 'lazy'
      img.src = src
      box.appendChild(img)
      previewsEl.appendChild(box)
    })
  }

  imagesEl.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || [])
    const LIMIT = 12
    const take = files.slice(0, LIMIT)
    const dataUrls = await Promise.all(take.map(fileToDataURL))
    selectedImages = dataUrls
    renderPreviews()
  })

  async function addPost(){
    const title = (titleEl.value || '').trim()
    const content = (contentEl.value || '').trim()
    if(!title || !content){
      alert('Please fill out both fields!')
      return
    }

    const posts = readPosts()
    posts.push({
      id: Date.now(),
      title,
      content,
      images: selectedImages.slice(),
      createdAt: new Date().toISOString()
    })
    savePosts(posts)

    titleEl.value = ''
    contentEl.value = ''
    imagesEl.value = ''
    selectedImages = []
    renderPreviews()
    showPosts()
  }

  function deletePost(id){
    const posts = readPosts().filter(p => p.id !== id)
    savePosts(posts)
    showPosts()
  }

  function clearAll(){
    if(!confirm('Delete all posts?')) return
    localStorage.removeItem(LS_KEY)
    showPosts()
  }

  function createCarousel(images){
    if(!images || !images.length) return null
    const wrap = document.createElement('div')
    wrap.className = 'carousel'

    const track = document.createElement('div')
    track.className = 'carousel-track'

    images.forEach(src => {
      const fig = document.createElement('figure')
      fig.style.margin = '0'
      fig.style.minWidth = '100%'
      const img = document.createElement('img')
      img.loading = 'lazy'
      img.alt = 'Post image'
      img.src = src
      fig.appendChild(img)
      track.appendChild(fig)
    })

    const controls = document.createElement('div')
    controls.className = 'carousel-controls'
    const prev = document.createElement('button')
    prev.type = 'button'; prev.textContent = '<'
    const next = document.createElement('button')
    next.type = 'button'; next.textContent = '>'
    controls.appendChild(prev); controls.appendChild(next)

    const indicators = document.createElement('div')
    indicators.className = 'carousel-indicators'
    const dots = images.map((_,i)=>{
      const d = document.createElement('span')
      d.className = 'dot' + (i===0?' active':'')
      indicators.appendChild(d)
      return d
    })

    let index = 0
    function update(){
      track.style.transform = `translateX(${-index*100}%)`
      dots.forEach((d,i)=> d.classList.toggle('active', i===index))
    }

    prev.addEventListener('click', ()=>{ index = (index-1+images.length)%images.length; update() })
    next.addEventListener('click', ()=>{ index = (index+1)%images.length; update() })

    wrap.appendChild(track)
    wrap.appendChild(controls)
    wrap.appendChild(indicators)
    return wrap
  }

  function showPosts(){
    const posts = readPosts().sort((a,b)=> {
      const ta = typeof a.createdAt === 'string' ? Date.parse(a.createdAt) : Number(a.createdAt || a.id)
      const tb = typeof b.createdAt === 'string' ? Date.parse(b.createdAt) : Number(b.createdAt || b.id)
      return (tb||0) - (ta||0)
    })
    postsEl.innerHTML = ''

    if(!posts.length){
      const p = document.createElement('p')
      p.className = 'post-meta'
      p.textContent = 'No posts yet.'
      postsEl.appendChild(p)
      return
    }

    posts.forEach(post => {
      const el = document.createElement('div')
      el.className = 'post'

      const header = document.createElement('div')
      header.className = 'post-header'
      const h3 = document.createElement('h3')
      h3.className = 'post-title'
      h3.textContent = post.title
      const meta = document.createElement('div')
      meta.className = 'post-meta'
      meta.textContent = new Date(post.createdAt||post.id).toLocaleString()
      const del = document.createElement('button')
      del.className = 'danger'
      del.textContent = 'Delete'
      del.addEventListener('click', () => deletePost(post.id))
      header.appendChild(h3); header.appendChild(meta); header.appendChild(del)

      el.appendChild(header)
      const body = document.createElement('p')
      body.textContent = post.content
      el.appendChild(body)

      const carousel = createCarousel(post.images || [])
      if (carousel) el.appendChild(carousel)

      postsEl.appendChild(el)
    })
  }

  publishBtn.addEventListener('click', addPost)
  clearAllBtn.addEventListener('click', clearAll)

  showPosts()
})

