(function () {
  function formatMoney(value) {
    try {
      return Number(value || 0).toLocaleString('vi-VN') + ' VNĐ';
    } catch (e) {
      return String(value || 0) + ' VNĐ';
    }
  }

  function removeVietnameseTones(str) {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g,"a"); 
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g,"e"); 
    str = str.replace(/ì|í|ị|ỉ|ĩ/g,"i"); 
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g,"o"); 
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g,"u"); 
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g,"y"); 
    str = str.replace(/đ/g,"d");
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
    str = str.replace(/Đ/g, "D");
    return str;
  }

  function updateCartCount() {
    var cartCountEl = document.getElementById('cartCount');
    if (!cartCountEl) return;
    fetch('/cart/api')
      .then(res => res.json())
      .then(data => {
        if (!data.error) {
          var total = data.items.reduce((sum, item) => sum + item.quantity, 0);
          cartCountEl.textContent = String(total);
        } else {
          cartCountEl.textContent = "0";
        }
      })
      .catch(e => console.error(e));
  }

  function addToCart(id, title, size, color, qty) {
    fetch('/cart/api/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id_str: id, size: size, color: color, qty: parseInt(qty, 10) || 1 })
    })
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        alert(data.error);
        if (data.error.includes('đăng nhập')) {
          window.location.href = '/login';
        }
      } else {
        alert('Đã thêm sản phẩm vào giỏ hàng!');
        updateCartCount();
      }
    })
    .catch(e => console.error(e));
  }

  function showCart() {
    var container = document.getElementById('cartItemsContainer');
    if (!container) return;
    container.innerHTML = '<div class="text-center text-muted py-4">Đang tải giỏ hàng...</div>';

    fetch('/cart/api')
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          container.innerHTML =
            '<div class="cart-empty-state">' +
              '<p class="fw-bold mb-1">Chưa thể hiển thị giỏ hàng</p>' +
              '<p class="small mb-3">' + data.error + '</p>' +
              '<a href="/login" class="btn btn-primary btn-sm rounded-pill px-4">Đăng nhập</a>' +
            '</div>';
          return;
        }

        container.innerHTML = '';
        if (!data.items || data.items.length === 0) {
          container.innerHTML =
            '<div class="cart-empty-state">' +
              '<i class="fas fa-shopping-bag fs-2 mb-2 opacity-50"></i>' +
              '<p class="fw-bold mb-1">Giỏ hàng đang trống</p>' +
              '<p class="small mb-3">Chọn sản phẩm để thêm vào giỏ và thanh toán.</p>' +
              '<a href="/product" class="btn btn-primary btn-sm rounded-pill px-4">Xem sản phẩm</a>' +
            '</div>';
          return;
        }

        // Thanh chọn tất cả
        var selectAllBar = document.createElement('div');
        selectAllBar.className = 'd-flex justify-content-between align-items-center mb-3 pb-2 border-bottom';
        selectAllBar.innerHTML =
          '<label class="d-flex align-items-center gap-2 small fw-semibold cursor-pointer mb-0">' +
            '<input type="checkbox" class="form-check-input mt-0" id="cartSelectAll">' +
            '<span>Chọn tất cả (' + data.items.length + ' dòng)</span>' +
          '</label>' +
          '<span class="small text-muted">Tối đa 99 / dòng theo tồn kho</span>';
        container.appendChild(selectAllBar);

        data.items.forEach(function (item) {
          var row = document.createElement('div');
          row.className = 'cart-item-row d-flex flex-wrap flex-sm-nowrap align-items-center gap-3 mb-2';

          var checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.className = 'select-item form-check-input mt-0 flex-shrink-0';
          checkbox.setAttribute('aria-label', 'Chọn ' + item.name);
          checkbox.dataset.cartItemId = item.cart_item_id;
          checkbox.dataset.priceRaw = item.price_raw;
          checkbox.dataset.qty = item.quantity;
          checkbox.dataset.stock = item.stock;

          var img = document.createElement('img');
          img.src = '/static/img/' + item.image;
          img.alt = item.name;
          img.style.width = '64px';
          img.style.height = '64px';
          img.style.objectFit = 'cover';
          img.className = 'rounded border flex-shrink-0';

          var text = document.createElement('div');
          text.className = 'flex-grow-1 min-w-0';
          var metaParts = [];
          if (item.size) metaParts.push('Size: ' + item.size);
          if (item.color) metaParts.push('Màu: ' + item.color);
          var metaHTML = metaParts.length ? '<div class="text-muted small">' + metaParts.join(' · ') + '</div>' : '';

          var stockWarn = '';
          if (item.stock <= 0) {
            stockWarn = '<div class="text-danger fw-semibold small mt-1"><i class="fas fa-ban me-1"></i>Đã hết hàng — bỏ chọn hoặc xóa để thanh toán</div>';
          } else if (item.quantity > item.stock) {
            stockWarn = '<div class="text-danger fw-semibold small mt-1"><i class="fas fa-exclamation-triangle me-1"></i>Chỉ còn ' + item.stock + ' sản phẩm trong kho</div>';
          } else if (item.stock <= 5) {
            stockWarn = '<div class="text-warning small fw-semibold mt-1">Còn ' + item.stock + ' sản phẩm</div>';
          }

          var lineTotal = (parseInt(item.price_raw, 10) || 0) * (parseInt(item.quantity, 10) || 0);
          text.innerHTML =
            '<div class="fw-bold small mb-1">' + item.name + '</div>' +
            metaHTML +
            '<div class="small mt-1">' +
              '<span class="price-text fw-bold">' + formatMoney(item.price_raw) + '</span>' +
              '<span class="text-muted ms-2">Tạm tính: ' + formatMoney(lineTotal) + '</span>' +
            '</div>' +
            stockWarn;

          var qtyControl = document.createElement('div');
          qtyControl.className = 'd-flex align-items-center gap-1 ms-auto flex-shrink-0';

          var btnMinus = document.createElement('button');
          btnMinus.type = 'button';
          btnMinus.className = 'btn btn-sm btn-outline-dark cart-qty-btn';
          btnMinus.setAttribute('aria-label', 'Giảm số lượng ' + item.name);
          btnMinus.textContent = '−';
          btnMinus.onclick = function() {
            if (item.quantity <= 1) {
              if (!confirm('Xóa "' + item.name + '" khỏi giỏ hàng?')) return;
            }
            updateCartQty(item.cart_item_id, item.quantity - 1);
          };

          var qtyDisplay = document.createElement('span');
          qtyDisplay.className = 'fw-bold small qty-display-raw';
          qtyDisplay.style.minWidth = '26px';
          qtyDisplay.style.textAlign = 'center';
          qtyDisplay.textContent = item.quantity;

          var btnPlus = document.createElement('button');
          btnPlus.type = 'button';
          btnPlus.className = 'btn btn-sm btn-outline-dark cart-qty-btn';
          btnPlus.setAttribute('aria-label', 'Tăng số lượng ' + item.name);
          btnPlus.textContent = '+';
          if (item.stock > 0 && item.quantity >= item.stock) {
            btnPlus.disabled = true;
            btnPlus.title = 'Đã đạt giới hạn tồn kho (' + item.stock + ')';
          }
          btnPlus.onclick = function() {
            updateCartQty(item.cart_item_id, item.quantity + 1);
          };

          qtyControl.appendChild(btnMinus);
          qtyControl.appendChild(qtyDisplay);
          qtyControl.appendChild(btnPlus);

          row.appendChild(checkbox);
          row.appendChild(img);
          row.appendChild(text);
          row.appendChild(qtyControl);
          container.appendChild(row);
        });

        var summaryBox = document.createElement('div');
        summaryBox.className = 'cart-summary-box mt-3';
        summaryBox.innerHTML =
          '<div class="d-flex justify-content-between align-items-center mb-1">' +
            '<span class="small text-muted">Đã chọn</span>' +
            '<span class="small fw-semibold" id="cartSelectedCount">0 sản phẩm</span>' +
          '</div>' +
          '<div class="d-flex justify-content-between align-items-center">' +
            '<span class="fw-bold">Tạm tính</span>' +
            '<span class="fw-bold price-text fs-5" id="cartTotalVal">0 VNĐ</span>' +
          '</div>' +
          '<div class="small text-muted mt-1">Phí giao hàng và mã giảm giá được tính ở bước thanh toán.</div>';
        container.appendChild(summaryBox);

        var actions = document.createElement('div');
        actions.className = 'd-flex gap-2 mt-3';

        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn btn-outline-danger rounded-pill px-4';
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Xóa đã chọn';
        deleteBtn.id = 'deleteSelectedBtn';

        deleteBtn.addEventListener('click', function () {
          var selectedIds = Array.from(container.querySelectorAll('.select-item:checked')).map(function (cb) {
            return cb.dataset.cartItemId;
          });
          if (!selectedIds.length) return;
          if (!confirm('Xóa ' + selectedIds.length + ' dòng đã chọn khỏi giỏ hàng?')) return;

          fetch('/cart/api/delete', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ cart_item_ids: selectedIds })
          }).then(() => {
            updateCartCount();
            showCart();
          });
        });

        var checkoutBtn = document.createElement('button');
        checkoutBtn.type = 'button';
        checkoutBtn.className = 'btn btn-primary rounded-pill flex-grow-1 fw-bold';
        checkoutBtn.textContent = 'Thanh toán đơn';
        checkoutBtn.addEventListener('click', function () {
          var selectedItems = Array.from(container.querySelectorAll('.select-item:checked'));
          if (!selectedItems.length) {
            alert('Vui lòng chọn ít nhất 1 sản phẩm để thanh toán.');
            return;
          }

          var invalidNames = [];
          selectedItems.forEach(function(cb) {
            var stock = parseInt(cb.dataset.stock, 10) || 0;
            var qty = parseInt(cb.dataset.qty, 10) || 0;
            if (stock <= 0 || qty > stock) {
              invalidNames.push(cb.getAttribute('aria-label') || 'Sản phẩm');
            }
          });

          if (invalidNames.length > 0) {
            alert('Có sản phẩm vượt tồn kho hoặc đã hết hàng (' + invalidNames.join(', ') + '). Hãy giảm số lượng hoặc bỏ chọn trước khi thanh toán.');
            return;
          }

          var selectedIds = selectedItems.map(function (cb) {
            return cb.dataset.cartItemId;
          });
          window.location.href = '/checkout?ids=' + selectedIds.join(',');
        });

        actions.appendChild(deleteBtn);
        actions.appendChild(checkoutBtn);
        container.appendChild(actions);

        function recalcTotal() {
          var sum = 0;
          var count = 0;
          var allBoxes = container.querySelectorAll('.select-item');
          var checkedBoxes = container.querySelectorAll('.select-item:checked');
          allBoxes.forEach(function(cb) {
            var rowEl = cb.closest('.cart-item-row');
            if (rowEl) rowEl.classList.toggle('is-selected', cb.checked);
          });
          checkedBoxes.forEach(function(cb) {
            var price = parseInt(cb.dataset.priceRaw, 10) || 0;
            var qty = parseInt(cb.dataset.qty, 10) || 0;
            sum += qty * price;
            count += qty;
          });
          var totalSpan = document.getElementById('cartTotalVal');
          var countSpan = document.getElementById('cartSelectedCount');
          var dBtn = document.getElementById('deleteSelectedBtn');
          var selAll = document.getElementById('cartSelectAll');
          if (totalSpan) totalSpan.textContent = formatMoney(sum);
          if (countSpan) countSpan.textContent = count + ' sản phẩm';
          if (dBtn) dBtn.disabled = checkedBoxes.length === 0;
          if (selAll) selAll.checked = allBoxes.length > 0 && checkedBoxes.length === allBoxes.length;
        }

        // Restore cart selections if any
        if (window.savedCartSelections && window.savedCartSelections.length > 0) {
          container.querySelectorAll('.select-item').forEach(cb => {
            if (window.savedCartSelections.includes(cb.dataset.cartItemId)) {
              cb.checked = true;
            }
          });
          window.savedCartSelections = null;
        }

        recalcTotal();

        var selectAllInput = document.getElementById('cartSelectAll');
        if (selectAllInput) {
          selectAllInput.addEventListener('change', function() {
            container.querySelectorAll('.select-item').forEach(function(cb) {
              cb.checked = selectAllInput.checked;
            });
            recalcTotal();
          });
        }

        container.onchange = function(e) {
          if (e.target && e.target.classList.contains('select-item')) {
            recalcTotal();
          }
        };
      })
      .catch(e => {
        container.innerHTML = '<div class="text-danger text-center py-3">Không tải được giỏ hàng. Vui lòng thử lại.</div>';
        console.error(e);
      });
  }
  window.ptUpdateCartCount = updateCartCount;

  function updateCartQty(cartItemId, newQty) {
    if (newQty < 0) newQty = 0;
    
    // Save selected checkbox state before refreshing cart
    var container = document.getElementById('cartItemsContainer');
    if (container) {
        var selectedIds = Array.from(container.querySelectorAll('.select-item:checked')).map(cb => cb.dataset.cartItemId);
        window.savedCartSelections = selectedIds;
    }
    
    fetch('/cart/api/update', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ cart_item_id: cartItemId, qty: newQty })
    }).then(() => {
      updateCartCount();
      showCart();
    });
  }

  function openCartModal(e) {
    if (e) e.preventDefault();
    showCart();
    var modalEl = document.getElementById('cartModal');
    if (!modalEl || typeof bootstrap === 'undefined') return;
    var modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (!modalInstance) {
      modalInstance = new bootstrap.Modal(modalEl);
    }
    modalInstance.show();
  }

  function bindCartIcon() {
    var cartIcon = document.getElementById('cartIcon');
    if (!cartIcon) return;
    cartIcon.addEventListener('click', openCartModal);
  }

  function buildDetailUrl(productId) {
    var urlTemplate = window.APP_URLS && window.APP_URLS.detailTemplate;
    if (urlTemplate) {
      return urlTemplate.replace('__ID__', encodeURIComponent(productId));
    }
    return '/detail/' + encodeURIComponent(productId);
  }

  function updateSearchResults() {
    var searchInput = document.getElementById('searchInput');
    var resultsContainer = document.getElementById('searchResults');
    if (!searchInput || !resultsContainer) return;

    var query = removeVietnameseTones((searchInput.value || '').toLowerCase().trim());
    var source = (window.PRODUCTS_DATA || []).filter(function (p) {
      return removeVietnameseTones((p.name || '').toLowerCase()).indexOf(query) >= 0;
    });

    resultsContainer.innerHTML = '';

    if (!query || source.length === 0) {
      resultsContainer.style.display = 'none';
      return;
    }

    source.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'list-group-item list-group-item-action d-flex align-items-center gap-3';
      a.href = buildDetailUrl(p.id);
      
      var img = document.createElement('img');
      img.src = '/static/img/' + p.image;
      img.style.width = '40px';
      img.style.height = '40px';
      img.style.objectFit = 'cover';
      img.className = 'rounded';
      
      var textContainer = document.createElement('div');
      var nameDiv = document.createElement('div');
      nameDiv.className = 'fw-bold text-dark';
      nameDiv.textContent = p.name;
      
      var priceDiv = document.createElement('div');
      priceDiv.className = 'text-danger small fw-semibold';
      priceDiv.textContent = p.price;
      
      textContainer.appendChild(nameDiv);
      textContainer.appendChild(priceDiv);
      
      a.appendChild(img);
      a.appendChild(textContainer);
      resultsContainer.appendChild(a);
    });

    resultsContainer.style.display = 'block';
  }

  function toNumber(value) {
    var n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function applyFilters() {
    // Disabled frontend filtering logic as this is now handled by the backend form submission
  }

  function bindCategoryFilter() {
    var categoryItems = document.querySelectorAll('#categoryList .list-group-item');
    if (!categoryItems.length) return;

    categoryItems.forEach(function (item) {
      item.addEventListener('click', function (e) {
        e.preventDefault();
        categoryItems.forEach(function (x) {
          x.classList.remove('active');
        });
        item.classList.add('active');
        applyFilters();
      });
    });
  }

  function bindSearch() {
    var searchInput = document.getElementById('searchInput');
    var searchContainer = document.getElementById('searchContainer');
    var searchResults = document.getElementById('searchResults');

    if (!searchInput || !searchContainer || !searchResults) return;

    searchInput.addEventListener('input', function () {
      updateSearchResults();
      applyFilters();
    });

    document.addEventListener('click', function (e) {
      if (!searchContainer.contains(e.target)) {
        searchResults.style.display = 'none';
      }
    });
  }

  function bindPriceAndSort() {
    var applyBtn = document.getElementById('applyPriceFilter');
    var resetBtn = document.getElementById('resetPriceFilter');
    var sortSelect = document.getElementById('sortSelect');

    if (applyBtn) {
      applyBtn.addEventListener('click', applyFilters);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var min = document.getElementById('minPrice');
        var max = document.getElementById('maxPrice');
        if (min) min.value = '';
        if (max) max.value = '';
        applyFilters();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', applyFilters);
    }

    var sizeSelect = document.getElementById('sizeSelect');
    if (sizeSelect) sizeSelect.addEventListener('change', applyFilters);
    
    var genderSelect = document.getElementById('genderSelect');
    if (genderSelect) genderSelect.addEventListener('change', applyFilters);
    
    var saleCheck = document.getElementById('saleCheck');
    if (saleCheck) saleCheck.addEventListener('change', applyFilters);
  }

  function bindProductCards() {
    var buttons = document.querySelectorAll('.product-item .btn-primary');
    if (!buttons.length) return;

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var card = button.closest('.product-item');
        if (!card) return;

        var id = card.getAttribute('data-id') || '';
        var title = ((card.querySelector('.card-title') || {}).textContent || '').trim();
        var sizeSelect = card.querySelector('.size-select');
        var colorSelect = card.querySelector('.color-select');
        var qtyInput = card.querySelector('.qty-input');

        var size = sizeSelect ? sizeSelect.value : '';
        if (sizeSelect && sizeSelect.options.length > 1 && size === '') {
            alert('Vui lòng chọn Kích cỡ (Size) trước khi thêm vào giỏ!');
            sizeSelect.focus();
            return;
        }
        var color = colorSelect ? colorSelect.value : '';
        if (colorSelect && colorSelect.options.length > 1 && color === '') {
            alert('Vui lòng chọn Màu sắc trước khi thêm vào giỏ!');
            colorSelect.focus();
            return;
        }
        var qty = qtyInput ? qtyInput.value : 1;

        addToCart(id, title, size, color, qty);
      });
    });
  }

  function bindDetailControls() {
    var qtyInput = document.getElementById('qtyInput');
    var qtyPlus = document.getElementById('qtyPlus');
    var qtyMinus = document.getElementById('qtyMinus');
    var sizeOptions = document.getElementById('sizeOptions');
    var addBtn = document.getElementById('addToCartBtn');
    var sizeStockNotice = document.getElementById('sizeStockNotice');
    var selectedSizeStock = document.getElementById('selectedSizeStock');
    var qtyMaxNotice = document.getElementById('qtyMaxNotice');

    if (qtyInput && qtyPlus) {
      qtyPlus.addEventListener('click', function () {
        var current = parseInt(qtyInput.value, 10) || 1;
        var maxStock = parseInt(qtyInput.getAttribute('max'), 10);
        if (maxStock && current >= maxStock) {
          alert('Số lượng yêu cầu đã đạt giới hạn tồn kho tối đa cho size này (' + maxStock + ' sản phẩm)!');
          return;
        }
        qtyInput.value = String(current + 1);
      });
    }

    if (qtyInput && qtyMinus) {
      qtyMinus.addEventListener('click', function () {
        var v = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = String(v > 1 ? v - 1 : 1);
      });
    }

    if (sizeOptions) {
      sizeOptions.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (!btn || !sizeOptions.contains(btn)) return;

        Array.from(sizeOptions.querySelectorAll('button')).forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');

        var size = btn.getAttribute('data-size') || btn.textContent.trim().split(' ')[0];
        var isOutOfStock = btn.classList.contains('out-of-stock') || btn.getAttribute('data-stock') === '0';
        var stock = parseInt(btn.getAttribute('data-stock'), 10);

        if (isOutOfStock || stock <= 0) {
          if (sizeStockNotice) {
            sizeStockNotice.innerHTML = '<span class="text-danger fw-bold"><i class="fas fa-exclamation-circle me-1"></i>Size ' + size + ' đã hết hàng. Vui lòng chọn size khác.</span>';
          }
          if (selectedSizeStock) {
            selectedSizeStock.innerHTML = '<span class="badge bg-danger">Size ' + size + ': Hết hàng</span>';
          }
          if (qtyMaxNotice) {
            qtyMaxNotice.innerHTML = '<span class="text-danger fw-semibold">Size ' + size + ' tạm hết hàng</span>';
          }
          if (qtyInput) {
            qtyInput.setAttribute('max', '0');
            qtyInput.value = '1';
          }
          if (addBtn) {
            addBtn.disabled = true;
            addBtn.classList.remove('btn-primary');
            addBtn.classList.add('btn-secondary');
            addBtn.innerHTML = '<i class="fas fa-ban me-2"></i>Size ' + size + ' hết hàng';
          }
        } else {
          if (sizeStockNotice) {
            if (stock <= 5) {
              sizeStockNotice.innerHTML = '<span class="text-warning fw-bold"><i class="fas fa-fire me-1"></i>Size ' + size + ' sắp hết — còn ' + stock + ' sản phẩm.</span>';
            } else {
              sizeStockNotice.innerHTML = '<span class="text-success fw-bold"><i class="fas fa-check-circle me-1"></i>Size ' + size + ' còn ' + stock + ' sản phẩm trong kho.</span>';
            }
          }
          if (selectedSizeStock) {
            selectedSizeStock.innerHTML = '<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">Size ' + size + ': còn ' + stock + ' sp</span>';
          }
          if (qtyMaxNotice) {
            qtyMaxNotice.textContent = 'Tối đa ' + stock + ' sản phẩm (Size ' + size + ')';
          }
          if (qtyInput) {
            qtyInput.setAttribute('max', String(stock));
            if (parseInt(qtyInput.value, 10) > stock) {
              qtyInput.value = String(stock);
            }
          }
          if (addBtn) {
            addBtn.disabled = false;
            addBtn.classList.remove('btn-secondary');
            addBtn.classList.add('btn-primary');
            addBtn.innerHTML = '<i class="fas fa-cart-plus me-2"></i>Thêm vào giỏ';
          }
        }
      });
    }

    var colorOptions = document.getElementById('colorOptions');
    if (colorOptions) {
      colorOptions.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (!btn || !colorOptions.contains(btn)) return;
        Array.from(colorOptions.querySelectorAll('button')).forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', function () {
        var id = addBtn.getAttribute('data-id') || '';
        var title = addBtn.getAttribute('data-title') || '';
        var activeSize = sizeOptions && sizeOptions.querySelector('button.active');
        var size = activeSize ? (activeSize.getAttribute('data-size') || activeSize.textContent.trim().split(' ')[0]) : '';
        if (sizeOptions && size === '' && sizeOptions.querySelectorAll('button').length > 0) {
            alert('Vui lòng chọn Kích cỡ (Size) trước khi thêm vào giỏ!');
            return;
        }

        if (activeSize && (activeSize.classList.contains('out-of-stock') || activeSize.getAttribute('data-stock') === '0')) {
            alert('Size ' + size + ' hiện đã hết hàng, vui lòng chọn size khác!');
            return;
        }
        
        var activeColor = colorOptions && colorOptions.querySelector('button.active');
        var color = activeColor ? activeColor.textContent.trim() : '';
        if (colorOptions && color === '' && colorOptions.querySelectorAll('button').length > 0) {
            alert('Vui lòng chọn Màu sắc (Color) trước khi thêm vào giỏ!');
            return;
        }

        var qty = parseInt(qtyInput ? qtyInput.value : 1, 10) || 1;
        var maxStock = parseInt(qtyInput ? qtyInput.getAttribute('max') : 0, 10);
        if (maxStock && qty > maxStock) {
            alert('Số lượng yêu cầu (' + qty + ') vượt quá số lượng còn lại trong kho của Size ' + size + ' (' + maxStock + ' sản phẩm)!');
            return;
        }

        addToCart(id, title, size, color, qty);
      });
    }
  }

  function initializeDataIndex() {
    var productItems = Array.from(document.querySelectorAll('.product-item'));
    productItems.forEach(function(item, index) {
      item.setAttribute('data-index', index);
    });
  }

  function initSaleCountdown() {
    setInterval(function() {
        var els = document.querySelectorAll('[data-sale-end]');
        var now = new Date().getTime();
        els.forEach(function(el) {
            var endTimeStr = el.getAttribute('data-sale-end');
            if (!endTimeStr || endTimeStr === 'None') return;
            var endTime = new Date(endTimeStr).getTime();
            var distance = endTime - now;
            
            var badgeArea = el.closest('.position-relative');
            var defaultBadge = badgeArea ? badgeArea.querySelector('.bg-danger.text-uppercase') : null;
            
            if (distance < 0) {
                el.classList.remove('d-block');
                el.style.setProperty('display', 'none', 'important');
                if(defaultBadge) {
                    defaultBadge.classList.remove('d-block', 'd-inline-block');
                    defaultBadge.style.setProperty('display', 'none', 'important');
                }
            } else {
                el.style.display = 'inline-block';
                var d = Math.floor(distance / (1000 * 60 * 60 * 24));
                var h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                var m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                var s = Math.floor((distance % (1000 * 60)) / 1000);
                el.innerHTML = '<i class="far fa-clock"></i> ' + d + 'd ' + h + 'h ' + m + 'm ' + s + 's';
            }
        });
    }, 1000);
  }

  function updateWishlistState() {
    var countEl = document.getElementById('wishlistCount');
    fetch('/api/wishlist/ids')
      .then(res => res.json())
      .then(data => {
        if (countEl) {
          countEl.textContent = String(data.count || 0);
        }
        var favIds = (data.id_strings || []).map(String);
        var favInts = (data.product_ids || []).map(String);
        
        document.querySelectorAll('.btn-wishlist-toggle').forEach(function(btn) {
          var pid = String(btn.getAttribute('data-product-id') || '');
          var icon = btn.querySelector('i');
          if (!icon) return;
          if (favIds.includes(pid) || favInts.includes(pid)) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            btn.title = "Đã lưu vào yêu thích (Bấm để bỏ)";
          } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            btn.title = "Thêm vào yêu thích";
          }
        });
      })
      .catch(err => console.error('Wishlist error:', err));
  }

  function toggleWishlist(productId, btnElement, isFromWishlistPage) {
    fetch('/api/wishlist/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: productId })
    })
    .then(res => res.json())
    .then(data => {
      if (data.require_login) {
        if (confirm(data.message + "\nBạn có muốn chuyển đến trang Đăng nhập ngay bây giờ?")) {
          window.location.href = '/login';
        }
        return;
      }
      if (data.success) {
        var countEl = document.getElementById('wishlistCount');
        if (countEl) {
          countEl.textContent = String(data.total_count);
        }
        
        if (isFromWishlistPage) {
          var card = document.getElementById('wishlist-card-' + productId);
          if (card) {
            card.style.transition = 'all 0.3s ease';
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8)';
            setTimeout(function() {
              card.remove();
              var remaining = document.querySelectorAll('#wishlistGrid .product-item');
              if (remaining.length === 0) {
                location.reload();
              }
            }, 300);
          }
        } else if (btnElement) {
          var icon = btnElement.querySelector('i');
          if (icon) {
            if (data.is_favorite) {
              icon.classList.remove('far');
              icon.classList.add('fas');
            } else {
              icon.classList.remove('fas');
              icon.classList.add('far');
            }
          }
        }
      }
    })
    .catch(err => console.error(err));
  }
  window.toggleWishlist = toggleWishlist;

  function bindWishlistButtons() {
    document.addEventListener('click', function(e) {
      var btn = e.target.closest('.btn-wishlist-toggle');
      if (btn) {
        e.preventDefault();
        var pid = btn.getAttribute('data-product-id');
        if (pid) {
          toggleWishlist(pid, btn, false);
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!window.PRODUCTS_DATA || window.PRODUCTS_DATA.length === 0) {
      fetch('/api/products/all')
        .then(res => res.json())
        .then(data => {
          if (data && data.success) {
            window.PRODUCTS_DATA = data.data;
          }
        })
        .catch(err => console.error(err));
    }

    initializeDataIndex();
    bindCartIcon();
    bindSearch();
    bindCategoryFilter();
    bindPriceAndSort();
    bindProductCards();
    bindDetailControls();
    updateCartCount();
    initSaleCountdown();
    bindWishlistButtons();
    updateWishlistState();

    if (window.location.hash === '#sale') {
      var saleCheck = document.getElementById('saleCheck');
      if (saleCheck) saleCheck.checked = true;
    }

    applyFilters();
  });
})();
